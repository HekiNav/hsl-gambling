"use server"

import z from "zod"
import { raceGameTable } from "../db/schema"
import { APITrip, DigitransitRoute, DigitransitStop, getRacePair, getTripDetails } from "../lib/api"
import getDB from "../lib/db"
import { getSession } from "../lib/session"

export interface RaceGameState<T extends string> {
    step: T,
    error?: string
}
export interface RaceGameStartState extends RaceGameState<"start"> { }

export type APITripWithRouteAndStop = APITrip & { route: DigitransitRoute, stops: DigitransitStop[] }

export interface RaceGameBetPlacingState extends RaceGameState<"bet_placing"> {
    trips: [APITripWithRouteAndStop, APITripWithRouteAndStop],
    gameId: string
}

export type AnyRaceGameState = RaceGameBetPlacingState | RaceGameStartState

export interface RaceGameAction<T extends string> {
    type: T
}

export interface RaceGameStartAction extends RaceGameAction<"start"> {
    mode: string
}

export type AnyRaceGameAction = RaceGameStartAction


export async function race(state: AnyRaceGameState, action: AnyRaceGameAction): Promise<AnyRaceGameState> {

    const session = await getSession()

    if (!session.isLoggedIn || !session.userId) return {
        step: "start",
        error: "Not logged in"
    }

    const db = getDB()

    switch (action.type) {
        case "start":
            const parsedMode = await z.enum(["stop_count", "total_delay"], { error: "Unknown mode" }).safeParseAsync(action.mode)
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
                    trip2: racePairData.data.second.trip.tripId
                }).returning({ gameId: raceGameTable.gameId })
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
                trips: [{
                    ...racePairData.data.first.trip,
                    route: first_route.data?.fuzzyTrip?.route || (first_route.data?.route!),
                    stops: first_route.data?.fuzzyTrip?.stops || (first_route.data?.route?.stops!)
                }, {
                    ...racePairData.data.second.trip,
                    route: second_route.data?.fuzzyTrip?.route || (first_route.data?.route!),
                    stops: second_route.data?.fuzzyTrip?.stops || (first_route.data?.route?.stops!)
                }]
            }
    }
}