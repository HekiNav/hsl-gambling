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
    trips: APITripWithRouteAndStop[],
    gameId: string,
    balance: number,
    mode: RaceType,
    tripCount: number
}

export interface RaceGameBetPlacedState extends RaceGameState<"bet_placed"> {
    trips: APITripWithRouteAndStop[],
    gameId: string,
    betTarget: number,
    betAmount: number,
    mode: RaceType,
    tripCount: number
}

export interface RaceGameResultsState extends RaceGameState<"results"> {
    trips: APITripWithRouteAndStop[],
    gameId: string,
    winState: 0 | 1 | 2,
    payout: number,
    mode: RaceType,
    tripCount: number
}

export type AnyRaceGameState = RaceGameBetPlacingState | RaceGameStartState | RaceGameBetPlacedState | RaceGameResultsState

export interface RaceGameAction<T extends string> {
    type: T
}

export interface RaceGameStartAction extends RaceGameAction<"start"> {
    mode: string,
    tripCount: number
}

export interface RaceGameBetAction extends RaceGameAction<"bet"> {
    betTarget: number,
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
            const parsedMode = await z.enum(["stop_count", "total_delay", "tlp_accepted", "total_wait", "doors_opened"], { error: "Unknown mode" }).safeParseAsync(action.mode)
            const parsedTripCount = await z.number({ error: "Invalid trip count" }).min(2).max(5).safeParseAsync(action.tripCount)
            if (!parsedMode.success || !parsedTripCount.success) return {
                step: "start",
                error: parsedMode.error ? z.treeifyError(parsedMode.error).errors.join(", ") : z.treeifyError(parsedTripCount.error!).errors.join(", ")
            }
            const racePairData = await getRacePair({tripCount: parsedTripCount.data})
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
                    trips: racePairData.data.trips.map(t => t.trip.tripId).join(","),
                    startTime: new Date(Date.now())
                }).returning({ gameId: raceGameTable.gameId })
            const userBalanceData = await db.query.usersTable.findFirst({ columns: { balance: true }, where: { userId: session.userId } })
            if (!new_game) return {
                step: "start",
                error: `Server error 500: Error while inserting to database`
            }
            const tripDetails = await Promise.all(racePairData.data.trips.map(t => getTripDetails(t.trip)))
            if (tripDetails.some(t => !t || !(t.data?.fuzzyTrip?.route || t.data?.route))) return {
                step: "start",
                error: `Server error 500: Error while fetching data from Digitransit`
            }
            return {
                step: "bet_placing",
                gameId: new_game.gameId,
                balance: userBalanceData?.balance || 0,
                trips: tripDetails.map((t, i) => ({
                    ...racePairData.data.trips[i].trip,
                    route: t?.data?.fuzzyTrip?.route || (t?.data?.route!),
                    stops: t?.data?.fuzzyTrip?.stops || (t?.data?.route?.stops!)
                })),
                mode: parsedMode.data,
                tripCount: parsedTripCount.data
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
                    target: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)], { error: "Bet target invalid" })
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
                mode: state.mode,
                tripCount: state.tripCount
            }
        case "payout":
            if (state.step != "bet_placed") return {
                step: "start"
            }
            const scores = state.trips.map(t => score(state.mode, t, decode(t.shape?.data || "", encodingConfig)))
            const winningTrips = scores.reduce<number[]>((p, c, i, a) => {
                const highest = a[p[0]]
                if (c > highest || i == 0) return [i]
                else if (c == highest) return [...p, i]
                else return p
            } , [])
            const isTie = winningTrips.length > 1 && winningTrips.some(i => i == state.betTarget)
            const winState = isTie ? 1 : state.betTarget === winningTrips[0] ? 2 : 0
            const payout = winState == 1 ? state.betAmount : state.betAmount * state.trips.length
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
                .update(raceGameTable)
                .set({
                    state: "complete",
                    winState
                })
                .where(eq(raceGameTable.gameId, state.gameId))
            return {
                ...state,
                step: "results",
                payout,
                winState
            } as RaceGameResultsState
    }
}