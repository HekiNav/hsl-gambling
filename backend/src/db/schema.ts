import { date, integer, pgEnum, pgTable, time, timestamp, text, real, primaryKey, boolean, uuid, doublePrecision, smallint } from "drizzle-orm/pg-core";

export const eventType = pgEnum("EventType", ["ars", "pas", "wait", "doo", "tla", "da", "dout", "ba", "bout", "vja", "vjout"])
export const transportMode = pgEnum("TransportMode", ["bus", "tram", "train", "ferry", "metro", "ubus"])

export const tripsTable = pgTable("trips", {
    tripId: text().primaryKey(),
    startTime: time({ withTimezone: true }).notNull(),
    operatingDay: date({ mode: "date" }).notNull(),
    routeId: text(),
    directionId: integer(),
    operator: integer().notNull(),
    vehicleId: integer().notNull(),
    transportMode: transportMode().notNull()
})

export const shapesTable = pgTable("shapes", {
    tripId: text().primaryKey().references(() => tripsTable.tripId),
    maxSpeed: real().notNull(),
    maxDelay: integer().notNull(),
    startTime: timestamp({ withTimezone: true }).notNull(),
    endTime: timestamp({ withTimezone: true }).notNull(),
    data: text().notNull()
})

export const shapePointsTable = pgTable("shapePoints", {
    id: uuid().defaultRandom().primaryKey(),
    tripId: text().notNull().references(() => tripsTable.tripId),
    timestamp: timestamp({ withTimezone: true }).notNull(),
    receivedAt: timestamp({ withTimezone: true }).notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    speed: real().default(-1).notNull(),
    heading: smallint().default(0).notNull(),
    delay: smallint().default(0).notNull(),
})

export const eventsTable = pgTable("events", {
    id: uuid().defaultRandom().primaryKey(),
    tripId: text().notNull().references(() => tripsTable.tripId),
    eventType: eventType().notNull(),
    stopId: text(),
    trafficLightAcknowledged: boolean(),
    stopScheduledArrival: timestamp({mode: "date", withTimezone: true}),
    stopScheduledDeparture: timestamp({mode: "date", withTimezone: true}),
    timestamp: timestamp({ withTimezone: true }).notNull(),
    lat: doublePrecision(),
    lng: doublePrecision(),
    delay: smallint(),
})

export type Shape = typeof shapesTable.$inferSelect
export type ShapePoint = typeof shapePointsTable.$inferSelect