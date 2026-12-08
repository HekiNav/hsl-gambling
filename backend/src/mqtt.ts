import * as mqtt from "mqtt"
import type { eventType } from "./db/schema.js";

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
}

const client = mqtt.connect("mqtt://mqtt.hsl.fi");

let msgCount = 0

client.on("connect", () => {
  client.subscribe("/hfp/v2/journey/ongoing/#", (err) => {
  });
});

const seenJunctions: Map<string, Set<number>> = new Map()

client.on("message", (topic, message) => {
  try {
    const json: HFPMessage = JSON.parse(message.toString())
    const [type, data] = Object.entries(json)[0]! as [HFPDataType, HFPData]

    const tripId = `${data.route}/${data.oday}/${data.start}`

    if (type == "VP") {
      //console.log("VP")
    } else if (type != "DUE" && type != "ARR" && type != "DEP" && type != "PDE" && type != "DOC" && type != "TLR") {
      if (type == "VJOUT") {
        seenJunctions.delete(tripId)
      } else if (type == "TLA") {

      }
      msgCount++
      console.log(msgCount, type)
    }
  } catch (error) {

  }
});
