"use server"

import z from "zod"
import { ClassicType, classicGameTable, usersTable } from "../db/schema"
import { APIEvent, APITrip, DigitransitRoute, DigitransitStop, getClassicStop, getRacePair, getStopAndTripDetails, getTripDetails, getTripEventsAndShape } from "../lib/api"
import getDB from "../lib/db"
import { getSession } from "../lib/session"
import { eq, sql } from "drizzle-orm"
import { executeTransaction } from "../lib/transaction"
import { score } from "../lib/race"
import { decode, encodingConfig } from "../lib/encoding"

export interface ClassicGameState<T extends string> {
    step: T,
    error?: string
}
export interface ClassicGameStartState extends ClassicGameState<"start"> { }

export type APITripWithRoute = APITrip & { route: DigitransitRoute }

export interface ClassicGameBetPlacingState extends ClassicGameState<"bet_placing"> {
    trip: APITripWithRoute,
    event: APIEvent,
    stop: DigitransitStop,
    gameId: string,
    balance: number,
    mode: ClassicType,
}

export interface ClassicGameBetPlacedState extends ClassicGameState<"bet_placed"> {
    trip: APITripWithRoute,
    event: APIEvent,
    stop: DigitransitStop,
    gameId: string,
    betTarget: boolean,
    betAmount: number,
    mode: ClassicType,
}

export interface ClassicGameResultsState extends ClassicGameState<"results"> {
    trip: APITripWithRoute,
    event: APIEvent,
    stop: DigitransitStop,
    gameId: string,
    winState: boolean,
    payout: number,
    mode: ClassicType,
}

export type AnyClassicGameState = ClassicGameBetPlacingState | ClassicGameStartState | ClassicGameBetPlacedState | ClassicGameResultsState

export interface ClassicGameAction<T extends string> {
    type: T
}

export interface ClassicGameStartAction extends ClassicGameAction<"start"> {
    mode: string
}

export interface ClassicGameBetAction extends ClassicGameAction<"bet"> {
    betTarget: boolean,
    betAmount: number
}
export interface ClassicGamePayoutAction extends ClassicGameAction<"payout"> {
}
export type AnyClassicGameAction = ClassicGameStartAction | ClassicGameBetAction | ClassicGamePayoutAction


export async function classic(state: AnyClassicGameState, action: AnyClassicGameAction): Promise<AnyClassicGameState> {

    const session = await getSession()

    if (!session.isLoggedIn || !session.userId) return {
        step: "start",
        error: "Not logged in"
    }

    const db = getDB()

    switch (action.type) {
        case "start":
            const parsedMode = await z.enum(["classic"], { error: "Unknown mode" }).safeParseAsync(action.mode)
            if (!parsedMode.success) return {
                step: "start",
                error: z.treeifyError(parsedMode.error).errors.join(", ")
            }
            const stopData = await getClassicStop()
            if (!stopData.success) return {
                step: "start",
                error: `Server error ${stopData.error.status}: ${stopData.error.message}`
            }
            if (!stopData.data.event.stopId || !stopData.data.trip.routeId) return {
                step: "start",
                error: `Server error: no stopId or routeId`
            }
            const [new_game] = await db
                .insert(classicGameTable)
                .values({
                    state: "in_progress",
                    userId: session.userId,
                    mode: parsedMode.data,
                    stopId: stopData.data.event.stopId,
                    tripId: stopData.data.trip.tripId,
                    startTime: new Date(Date.now())
                }).returning({ gameId: classicGameTable.gameId })
            const userBalanceData = await db.query.usersTable.findFirst({ columns: { balance: true }, where: { userId: session.userId } })
            if (!new_game) return {
                step: "start",
                error: `Server error 500: Error while inserting to database`
            }
            const details = await getStopAndTripDetails(stopData.data.event.stopId, stopData.data.trip.routeId)
            if (!details || !details.data?.route || !details.data.stop) return {
                step: "start",
                error: `Server error 500: Error while fetching data from Digitransit`
            }
            return {
                step: "bet_placing",
                gameId: new_game.gameId,
                balance: userBalanceData?.balance || 0,
                stop: details.data.stop,
                mode: parsedMode.data,
                event: stopData.data.event,
                trip: {...stopData.data.trip, route: details.data.route}
            }
        case "bet":
            if (state.step != "bet_placing") return {
                step: "start"
            }
            const userBalance = await db.query.usersTable.findFirst({ where: { userId: session.userId }, columns: { balance: true } })
            const parsedBet = await z.object(
                {
                    amount: z
                        .number()
                        .min(1, { error: "Bet must be at least 1" })
                        .max(userBalance?.balance || 0, { error: "You cannot bet more than your balance" }),
                    target: z.boolean({ error: "Bet target invalid" })
                }, { error: "Invalid bet" }).safeParseAsync({ amount: action.betAmount, target: action.betTarget })
            if (!parsedBet.success) return {
                ...state,
                error: z.treeifyError(parsedBet.error).properties?.amount?.errors.join(", ")
            }
            await db
                .update(classicGameTable)
                .set({ betTarget: parsedBet.data.target })
                .where(eq(classicGameTable.gameId, state.gameId))
            await db
                .update(usersTable)
                .set({
                    amountBet: sql`${usersTable.amountBet} + ${parsedBet.data.amount}`,
                    gamesPlayed: sql`${usersTable.gamesPlayed} + 1`,
                })
                .where(eq(usersTable.userId, session.userId))
            await executeTransaction({
                amount: parsedBet.data.amount,
                gameId: state.gameId,
                type: "bet",
                fromUserId: session.userId
            })
            return {
                ...state,
                step: "bet_placed",
                betAmount: parsedBet.data.amount,
                betTarget: parsedBet.data.target,
            }
        case "payout":
            if (state.step != "bet_placed") return {
                step: "start"
            }
            const winState = state.event.eventType == "ars" === state.betTarget
            const payout = state.betAmount * 1.75
            if (winState) {
                await executeTransaction({
                    amount: payout,
                    gameId: state.gameId,
                    type: "payout",
                    toUserId: session.userId
                })
                await db
                    .update(usersTable)
                    .set({
                        amountWon: sql`${usersTable.amountWon} + ${payout - state.betAmount}`,
                        gamesWon: sql`${usersTable.gamesWon} + 1`,
                    })
                    .where(eq(usersTable.userId, session.userId))
            } else {
                await db
                    .update(usersTable)
                    .set({
                        amountLost: sql`${usersTable.amountLost} + ${state.betAmount}`,
                        gamesLost: sql`${usersTable.gamesLost} + 1`,
                    })
                    .where(eq(usersTable.userId, session.userId))
            }
            await db
                .update(classicGameTable)
                .set({
                    state: "complete",
                    winState
                })
                .where(eq(classicGameTable.gameId, state.gameId))
            return {
                ...state,
                step: "results",
                payout,
                winState
            } as ClassicGameResultsState
    }
}