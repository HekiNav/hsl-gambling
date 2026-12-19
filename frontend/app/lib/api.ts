interface APIError {
    status: number,
    message: string
}
interface APIData<T> {
    data: T,
    success: true
}
export type APIMessage<T> = { error: APIError, success: false } | APIData<T>

export type APITransportMode = "bus" | "tram" | "train" | "ferry" | "metro" | "ubus"

export interface APITrip {
    tripId: string,
    startTime: string,
    operatingDay: string,
    routeId: string | null,
    directionId: number | null,
    operator: number,
    vehicleId: number,
    transportMode: APITransportMode,
    events?: APIEvent[]
    shape?: APIShape
}
export type APIEventType = "ars" | "pas" | "wait" | "doo" | "tla" | "da" | "dout" | "ba" | "bout" | "vja" | "vjout"

export interface APIEvent {
    id: string
    tripId: string
    eventType: APIEventType,
    stopId: string | null
    trafficLightAcknowledged: boolean | null,
    stopScheduledArrival: string | null,
    stopScheduledDeparture: string | null,
    timestamp: string,
    lat: number | null,
    lng: number | null,
    delay: number | null,
}

export interface APIShape {
    tripId: string,
    maxSpeed: number,
    maxDelay: number,
    startTime: string,
    endTime: string,
    data: string
}
export type RacepairAPIMessage = APIMessage<{ trips: { shape: APIShape, trip: APITrip, duration: number }[] }>
export async function getRacePair({ tripCount = 2 }: { tripCount?: number }): Promise<RacepairAPIMessage> {
    const response = await fetch(process.env.API_URL + "/racepair?count=" + tripCount)
    try {
        const json = await response.json()
        return json as RacepairAPIMessage
    } catch (error) {
        return {
            error: {
                status: response.status,
                message: response.statusText
            },
            success: false
        }
    }
}
export type ClassicStopAPIMessage = APIMessage<{ event: APIEvent, trip: APITrip }>
export async function getClassicStop(): Promise<ClassicStopAPIMessage> {
    const response = await fetch(process.env.API_URL + "/stop/")
    try {
        const json = await response.json()
        return json as ClassicStopAPIMessage
    } catch (error) {
        return {
            error: {
                status: response.status,
                message: response.statusText
            },
            success: false
        }
    }
}
const stopTripQuery = `
query TripStopQuery($route: String!, $stop: String!) {
  route(id: $route) {
    gtfsId
    shortName
    longName
    mode
    type
  }
  stop(id: $stop) {
    name
    locationType
    desc
    platformCode
    gtfsId
  }
}
`
export type StopAndTrip = { data?: { route?: DigitransitRoute, stop?: DigitransitStop } }
export async function getStopAndTripDetails(stopId: string, routeId: string): Promise<StopAndTrip | null> {
    const response = await fetch(process.env.DIGITRANSIT_URL || "", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            query: tripQuery,
            variables: { "route": `HSL:${routeId}`, "stop": `HSL:${stopId}` }
        })
    })
    try {
        const json = await response.json()
        return json as TripQueryResult
    } catch (error) {
        console.error(error)
        return null
    }
}
export async function getTripEventsAndShape(tripId: string): Promise<APIMessage<{ trip: APITrip }>> {
    const response = await fetch(process.env.API_URL + "/trips/" + tripId + "?withEvents&withShape")
    try {
        const json = await response.json()
        return json as APIMessage<{ trip: APITrip }>
    } catch (error) {
        return {
            error: {
                status: response.status,
                message: response.statusText
            },
            success: false
        }
    }
}
export type TripQueryResult = { data?: { fuzzyTrip?: { stops?: DigitransitStop[], route?: DigitransitRoute }, route?: DigitransitRoute & { stops?: DigitransitStop[] } } }
export async function getTripDetails(trip: APITrip): Promise<null | TripQueryResult> {
    const response = await fetch(process.env.DIGITRANSIT_URL || "", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            query: tripQuery,
            variables: { "date": trip.operatingDay.slice(0, 10), "direction": (trip.directionId || 0) - 1, "route": `HSL:${trip.routeId}`, "time": Number(trip.startTime.slice(0, 2)) * 3600 + Number(trip.startTime.slice(3, 5)) * 60 }
        })
    })
    try {
        const json = await response.json()
        return json as TripQueryResult
    } catch (error) {
        console.error(error)
        return null
    }
}

const tripQuery = `
query TripQuery($date: String!, $direction: Int!, $route: String!, $time: Int!) {
  fuzzyTrip(date: $date, direction: $direction, route: $route, time: $time) {
    stops {
      gtfsId
      name
      platformCode
      code
    }
    route {
      gtfsId
      shortName
      longName
      mode
      type
    }
  }
  route(id: $route) {
    gtfsId
    shortName
    longName
    mode
    type
    stops {
      name
      platformCode
      code
      gtfsId
    }
  }
}
`
export interface DigitransitStop {
    gtfsId: string
    name: string
    platformCode: string
    code: string
}

export interface DigitransitRoute {
    gtfsId: string
    shortName?: string
    longName: string
    mode: DigitransitTransportMode
    type: number
}
export type DigitransitTransportMode = "AIRPLANE" | "BUS" | "CABLE_CAR" | "CARPOOL" | "COACH" | "FERRY" | "FUNICULAR" | "GONDOLA" | "MONORAIL" | "RAIL" | "SNOW_AND_ICE" | "SUBWAY" | "TAXI" | "TRAM" | "TROLLEYBUS"