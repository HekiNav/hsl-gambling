import { RaceType } from "../db/schema";
import { APIEvent, APITrip } from "./api";
import { Decoded, encodingConfig } from "./encoding";
import { dateStringtoEpoch } from "./util";
export type RaceModeScore = { type: "event", score: (e: APIEvent[]) => number, filter: (e: APIEvent[], ne: APIEvent[]) => [APIEvent[], APIEvent[]]}
    | { type: "shape", score: (e: Decoded<typeof encodingConfig>[]) => number, filter: (e: Decoded<typeof encodingConfig>[], ne: Decoded<typeof encodingConfig>[]) => [Decoded<typeof encodingConfig>[], Decoded<typeof encodingConfig>[]] }

const modeScoreFunctions: Record<RaceType, RaceModeScore> = {
    stop_count: { type: "event", score: (e) => e.filter(a => a.eventType == "ars").length, filter: (e) => [e.filter(a => a.eventType == "ars"), e.filter(a => a.eventType == "pas")] },
    total_delay: { type: "shape", score: (s) => {
        const d = Math.round(s[s.length - 1]?.delay / 60)
        //if (Math.abs(d) < 3) return 0
        return d
    }, filter: (s, ns) => [[s[0], (s.length == ns.length ? s[s.length-1] : s[0])],[]] }
}

export function score(mode: RaceType, trip: APITrip, decodedShape: Decoded<typeof encodingConfig>[], beforeTime?: number) {
    const s = modeScoreFunctions[mode]
    return (s.type === "event" ? 
        s.score(trip.events?.filter(e => !beforeTime || dateStringtoEpoch(e.timestamp) <= beforeTime) || []) : 
        s.score(decodedShape.filter(e => !beforeTime || e.time * 1000 <= beforeTime))) || 0
}

export function filter(mode: RaceType, trip: APITrip, decodedShape: Decoded<typeof encodingConfig>[], beforeTime?: number) {
    const s = modeScoreFunctions[mode]
    return (s.type === "event" ? 
        s.filter(trip.events?.filter(e => !beforeTime || dateStringtoEpoch(e.timestamp) <= beforeTime && e.lat && e.lng) || [], trip.events?.filter(e => e.lng && e.lat) || []) : 
        s.filter(decodedShape.filter(e => !beforeTime || e.time * 1000 <= beforeTime), decodedShape)) || 0
}