import { doublePrecision, smallint } from "drizzle-orm/cockroach-core";
import { date, integer, pgEnum, pgTable, time, timestamp, text, real, primaryKey } from "drizzle-orm/pg-core";

export const eventType = pgEnum("EventType", ["due", "arr", "dep", "ars", "pde", "pas", "wait", "doo", "doc", "tlr", "tla", "da", "dout", "ba", "bout", "vja", "vjout"])

export const tripsTable = pgTable("trips", {
    tripId: text().primaryKey(),
    startTime: time({ withTimezone: false }).notNull(),
    operatingDay: date({ mode: "string" }).notNull(),
    routeId: text().notNull(),
    operator: integer().notNull(),
    vehicleId: integer().notNull()
})

export const shapesTable = pgTable("shapes", {
    tripId: text().primaryKey().references(() => tripsTable.tripId),
    maxSpeed: real().notNull(),
    startTime: timestamp().notNull(),
    endTime: timestamp().notNull(),
    data: text().notNull()
})

export const shapePointsTable = pgTable("shapePoints", {
    tripId: text().references(() => tripsTable.tripId),
    timestamp: timestamp().notNull(),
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
    timestamp: timestamp().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
})
