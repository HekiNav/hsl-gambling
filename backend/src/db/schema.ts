import { doublePrecision, smallint } from "drizzle-orm/cockroach-core";
import { date, integer, pgEnum, pgTable, time, timestamp, text, real, primaryKey, boolean } from "drizzle-orm/pg-core";

export const eventType = pgEnum("EventType", ["ars", "pas", "wait", "doo", "tla", "da", "dout", "ba", "bout", "vja", "vjout"])

export const tripsTable = pgTable("trips", {
    tripId: text().primaryKey(),
    startTime: time({ withTimezone: false }).notNull(),
    operatingDay: date({ mode: "string" }).notNull(),
    routeId: text(),
    operator: integer().notNull(),
    vehicleId: integer().notNull()
})

export const shapesTable = pgTable("shapes", {
    tripId: text().primaryKey().references(() => tripsTable.tripId),
    maxSpeed: real().notNull(),
    startTime: timestamp({withTimezone: true}).notNull(),
    endTime: timestamp({withTimezone: true}).notNull(),
    data: text().notNull()
})

export const shapePointsTable = pgTable("shapePoints", {
    tripId: text().notNull().references(() => tripsTable.tripId),
    timestamp: timestamp({withTimezone: true}).notNull(),
    receivedAt: timestamp({withTimezone: true}).notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    speed: real().notNull(),
    heading: smallint().notNull(),
}, p => [
    primaryKey({ columns: [p.tripId, p.timestamp] })
])

export const eventsTable = pgTable("events", {
    tripId: text().primaryKey().references(() => tripsTable.tripId),
    eventType: eventType().notNull(),
    stopId: text(),
    trafficLightAcknowledged: boolean(),
    timestamp: timestamp({withTimezone: true}).notNull(),
    lat: doublePrecision(),
    lng: doublePrecision(),
})
