import * as mqtt from "mqtt"
import { eventsTable, shapePointsTable, shapesTable, tripsTable, type eventType, type Shape, type ShapePoint } from "./db/schema.js";
import { db } from "./db.js";
import { eq, sql } from "drizzle-orm";
import { decode, encode, type EncodingConfig } from "./encoding.js";

type ExactlyOneOf<K extends PropertyKey, T, All extends PropertyKey = K> =
  K extends PropertyKey
  ? { [P in K]: T } & { [P in Exclude<All, K>]?: never }
  : never

type HFPDataType = Uppercase<"due" | "arr" | "dep" | "ars" | "pde" | "pas" | "wait" | "doo" | "doc" | "tlr" | "tla" | "da" | "dout" | "ba" | "bout" | "vja" | "vjout" | "pde" | "vp">

export type HFPMessage = ExactlyOneOf<HFPDataType, HFPData>

export interface HFPData {
  desi?: string
  dir?: "1" | "2"
  oper: number
  veh: number
  tst: string
  tsi: number
  spd: number
  hdg: number
  lat: number | null
  long: number | null
  acc: number
  dl?: number
  odo: number
  drst: 0 | 1
  oday?: string
  jrn?: number
  line?: number
  start?: string
  loc: "GPS" | "ODO" | "MAN" | "DR" | "N/A"
  stop?: string
  route?: string
  occu?: number
  seq: number
  label: string
  ttarr?: string
  ttdep?: string
  "tlp-decision": "ACK" | "NAK"
}

const client = mqtt.connect("mqtt://mqtt.hsl.fi");

let msgCount = 0

client.on("connect", () => {
  client.subscribe("/hfp/v2/journey/ongoing/#", (err) => {
    if (err) throw err
    console.log(`[INGEST] Connected MQTT`)
  });
});

client.on("disconnect", () => {
  console.error("[INGEST] Disconnected")
})

client.on("reconnect", () => {
  console.error("[INGEST] Reconnecting")
})

const ongoingTrips = new Set<string>()

setInterval(() => {
  compactShapes()
}, 60_000)

client.on("message", async (topic, message) => {
  const [_, prefix, version, journey_type, temporal_type, event_type, transport_mode, operator_id, vehicle_number, route_id, direction_id, headsign, start_time, next_stop, geohash_level, geohash, sid] = topic.split("/")
  try {
    const json: HFPMessage = JSON.parse(message.toString())
    const [type, data] = Object.entries(json)[0]! as [HFPDataType, HFPData]

    if (!data.route || !data.start || !data.oday) return

    const tripId = `${data.route}/${data.dir}/${data.oday}/${data.start}`

    if (!ongoingTrips.has(tripId)) {
      const dbTrip = await db.query.tripsTable.findFirst({ where: { tripId }, columns: { tripId: true } })
      if (!dbTrip) {
        await db.insert(tripsTable).values({
          operatingDay: new Date(data.oday),
          operator: data.oper,
          routeId: data.route,
          directionId: data.dir ? Number(data.dir) : null,
          startTime: data.start || new Date().toISOString(),
          tripId,
          transportMode: transport_mode as "bus" | "tram" | "train" | "ferry" | "metro" | "ubus",
          vehicleId: data.veh
        }).onConflictDoNothing()
      }
      ongoingTrips.add(tripId)
    }

    if (type == "VP") {
      if (!data.lat || !data.long || !data.spd || !data.hdg || !data.dl) return
      await db.insert(shapePointsTable).values({
        lat: data.lat!,
        lng: data.long!,
        timestamp: new Date(data.tst),
        receivedAt: new Date(),
        tripId,
        heading: data.hdg,
        speed: data.spd,
        delay: data.dl
      })
    } else if (type != "DUE" && type != "ARR" && type != "DEP" && type != "PDE" && type != "DOC" && type != "TLR") {
      if (type == "VJOUT") {
        ongoingTrips.delete(tripId)
      }
      await db.insert(eventsTable).values({
        eventType: type.toLowerCase() as Lowercase<typeof type>,
        lat: data.lat,
        lng: data.long,
        timestamp: new Date(data.tst),
        tripId,
        stopId: data.stop || null,
        trafficLightAcknowledged: data["tlp-decision"] ? data["tlp-decision"] == "ACK" : null,
        stopScheduledArrival: data.ttarr ? new Date(data.ttarr) : null,
        stopScheduledDeparture: data.ttdep ? new Date(data.ttdep) : null,
        delay: data.dl
      })
    }
  } catch (error) {
    console.error(error)
  }
});

export const encodingConfig: EncodingConfig<"lat" | "lng" | "time" | "speed" | "heading" | "delay"> = {
  lat: {
    scale: 1e5
  },
  lng: {
    scale: 1e5
  },
  heading: {
    scale: 1,
    wrap: 360
  },
  speed: {
    scale: 10
  },
  time: {
    scale: 1
  },
  delay: {
    scale: 1
  }
}

/**
 * Converts latlng points with properties to an encoded string to save space
 */
export async function compactShapes() {
  const idle = await db
    .select({ tripId: shapePointsTable.tripId })
    .from(shapePointsTable)
    .groupBy(shapePointsTable.tripId)
    .having(sql`max(${shapePointsTable.receivedAt}) < now() - interval '10 minutes'`)

  console.log(`[INGEST] Compressing ${idle.length}`)

  for (const { tripId } of idle) {
    await db.transaction(async tx => {
      const rows = await tx.delete(shapePointsTable)
        .where(eq(shapePointsTable.tripId, tripId))
        .returning()
      if (!rows.length) return

      const [existing] = await tx.select().from(shapesTable)
        .where(eq(shapesTable.tripId, tripId))
        .for("update")

      const shape = compactShape(existing, rows, tripId);
      await tx.insert(shapesTable).values(shape)
        .onConflictDoUpdate({ target: shapesTable.tripId, set: shape })
    })
  }
}

export function compactShape(existing: Shape | undefined, rows: ShapePoint[], tripId: string): Shape {
  const byTime = new Map((existing ? decode(existing.data, encodingConfig) : []).map(p => [p.time, p]));
  for (const { lat, lng, speed, heading, timestamp, delay } of rows) {
    const time = Math.round(timestamp.getTime() / 1000);
    byTime.set(time, { lat, lng, speed, heading, time, delay });
  }
  const points = [...byTime.values()].sort((a, b) => a.time - b.time);

  const shape = {
    tripId,
    maxSpeed: points.reduce((max, p) => Math.max(max, p.speed), 0),
    maxDelay: points.reduce((max, p) => Math.max(max, p.delay), 0),
    startTime: new Date(points[0]!.time * 1000),
    endTime: new Date(points.at(-1)!.time * 1000),
    data: encode(points, encodingConfig),
  };
  return shape;
}
