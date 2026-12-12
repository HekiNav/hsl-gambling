import { RaceType } from "../db/schema";
import { APIEvent, APITrip } from "./api";
import { Decoded, encodingConfig } from "./encoding";
import { dateStringtoEpoch } from "./util";
export type RaceModeScore = { type: "event", score: (e: APIEvent[]) => number }
    | { type: "shape", score: (e: Decoded<typeof encodingConfig>[]) => number }

const modeScoreFunctions: Record<RaceType, RaceModeScore> = {
    stop_count: { type: "event", score: (e) => e.filter(a => a.eventType == "ars").length },
    total_delay: { type: "shape", score: (s) => s[s.length - 1].delay }
}

export function score(mode: RaceType, trip: APITrip, decodedShape: Decoded<typeof encodingConfig>[], beforeTime?: number) {
    const s = modeScoreFunctions[mode]
    return (s.type === "event" ? 
        s.score(trip.events?.filter(e => !beforeTime || dateStringtoEpoch(e.timestamp) <= beforeTime) || []) : 
        s.score(decodedShape.filter(e => !beforeTime || e.time * 1000 <= beforeTime))) || 0
}