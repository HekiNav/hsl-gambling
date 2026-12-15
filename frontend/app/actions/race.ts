"use server"

import z from "zod"
import { raceGameTable, RaceType, usersTable } from "../db/schema"
import { APITrip, DigitransitRoute, DigitransitStop, getRacePair, getTripDetails, getTripEventsAndShape } from "../lib/api"
import getDB from "../lib/db"
import { getSession } from "../lib/session"
import { eq, sql } from "drizzle-orm"
import { executeTransaction } from "../lib/transaction"
import { score } from "../lib/race"
import { decode, encodingConfig } from "../lib/encoding"

export interface RaceGameState<T extends string> {
    step: T,
    error?: string
}
export interface RaceGameStartState extends RaceGameState<"start"> { }

export type APITripWithRouteAndStop = APITrip & { route: DigitransitRoute, stops: DigitransitStop[] }

export interface RaceGameBetPlacingState extends RaceGameState<"bet_placing"> {
    trips: [APITripWithRouteAndStop, APITripWithRouteAndStop],
    gameId: string,
    balance: number,
    mode: RaceType
}

export interface RaceGameBetPlacedState extends RaceGameState<"bet_placed"> {
    trips: [APITripWithRouteAndStop, APITripWithRouteAndStop],
    gameId: string,
    betTarget: 0 | 1,
    betAmount: number,
    mode: RaceType
}

export interface RaceGameResultsState extends RaceGameState<"results"> {
    trips: [APITripWithRouteAndStop, APITripWithRouteAndStop],
    gameId: string,
    winState: boolean,
    payout: number,
    mode: RaceType
}

export type AnyRaceGameState = RaceGameBetPlacingState | RaceGameStartState | RaceGameBetPlacedState | RaceGameResultsState

export interface RaceGameAction<T extends string> {
    type: T
}

export interface RaceGameStartAction extends RaceGameAction<"start"> {
    mode: string
}

export interface RaceGameBetAction extends RaceGameAction<"bet"> {
    betTarget: 0 | 1,
    betAmount: number
}
export interface RaceGamePayoutAction extends RaceGameAction<"payout"> {
}
export type AnyRaceGameAction = RaceGameStartAction | RaceGameBetAction | RaceGamePayoutAction


export async function race(state: AnyRaceGameState, action: AnyRaceGameAction): Promise<AnyRaceGameState> {

    const session = await getSession()

    if (!session.isLoggedIn || !session.userId) return {
        step: "start",
        error: "Not logged in"
    }

    const db = getDB()

    switch (action.type) {
        case "start":
            const parsedMode = await z.enum(["stop_count", "total_delay", "tlp_accepted", "total_wait"], { error: "Unknown mode" }).safeParseAsync(action.mode)
            if (!parsedMode.success) return {
                step: "start",
                error: z.treeifyError(parsedMode.error).errors.join(", ")
            }
            const racePairData = await getRacePair()
            if (!racePairData.success) return {
                step: "start",
                error: `Server error ${racePairData.error.status}: ${racePairData.error.message}`
            }
            const [new_game] = await db
                .insert(raceGameTable)
                .values({
                    state: "in_progress",
                    userId: session.userId,
                    mode: parsedMode.data,
                    trip1: racePairData.data.first.trip.tripId,
                    trip2: racePairData.data.second.trip.tripId,
                    startTime: new Date(Date.now())
                }).returning({ gameId: raceGameTable.gameId })
            const userBalanceData = await db.query.usersTable.findFirst({ columns: { balance: true }, where: { userId: session.userId } })
            if (!new_game) return {
                step: "start",
                error: `Server error 500: Error while inserting to database`
            }
            const [first_route, second_route] = await Promise.all(Object.values(racePairData.data).map(t => getTripDetails(t.trip)))
            if (!first_route || !second_route) return {
                step: "start",
                error: `Server error 500: Error while fetching data from Digitransit`
            }
            return {
                step: "bet_placing",
                gameId: new_game.gameId,
                balance: userBalanceData?.balance || 0,
                trips: [{
                    ...racePairData.data.first.trip,
                    route: first_route.data?.fuzzyTrip?.route || (first_route.data?.route!),
                    stops: first_route.data?.fuzzyTrip?.stops || (first_route.data?.route?.stops!)
                }, {
                    ...racePairData.data.second.trip,
                    route: second_route.data?.fuzzyTrip?.route || (first_route.data?.route!),
                    stops: second_route.data?.fuzzyTrip?.stops || (first_route.data?.route?.stops!)
                }],
                mode: parsedMode.data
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
                    target: z.union([z.literal(0), z.literal(1)], { error: "Bet target invalid" })
                }, { error: "Invalid bet" }).safeParseAsync({ amount: action.betAmount, target: action.betTarget })
            if (!parsedBet.success) return {
                ...state,
                error: z.treeifyError(parsedBet.error).properties?.amount?.errors.join(", ")
            }
            await db
                .update(raceGameTable)
                .set({ betTarget: parsedBet.data.target })
                .where(eq(raceGameTable.gameId, state.gameId))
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
            const fullTrips = await Promise.all(state.trips.map(async t => {
                const response = await getTripEventsAndShape(t.tripId)
                if (!response.success) return t
                return { ...t, events: response.data.trip.events, shape: response.data.trip.shape }
            })) as [APITripWithRouteAndStop, APITripWithRouteAndStop]
            return {
                step: "bet_placed",
                betAmount: parsedBet.data.amount,
                betTarget: parsedBet.data.target,
                gameId: state.gameId,
                trips: fullTrips,
                mode: state.mode
            }
        case "payout":
            if (state.step != "bet_placed") return {
                step: "start"
            }
            const score_0 = score(state.mode, state.trips[0], decode(state.trips[0].shape?.data || "", encodingConfig))
            const score_1 = score(state.mode, state.trips[1], decode(state.trips[1].shape?.data || "", encodingConfig))
            const winningTrip = score_0 > score_1 ? 0 : 1
            const winState = state.betTarget === winningTrip || score_0 === score_1
            const payout = winState ? state.betAmount * 2 : 0
            await db
                .update(raceGameTable)
                .set({
                    state: "complete",
                    winState
                })
                .where(eq(raceGameTable.gameId, state.gameId))

            if (winState) {
                await executeTransaction({
                    amount: state.betAmount * 2,
                    gameId: state.gameId,
                    type: "payout",
                    toUserId: session.userId
                })
                await db
                    .update(usersTable)
                    .set({
                        amountWon: sql`${usersTable.amountWon} + ${state.betAmount}`,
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
            return {
                ...state,
                step: "results",
                payout,
                winState
            } as RaceGameResultsState
    }
}