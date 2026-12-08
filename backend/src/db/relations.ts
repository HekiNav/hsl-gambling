import { defineRelations } from "drizzle-orm"
import * as schema from "./schema.js"

export default defineRelations(schema, (p) => ({
    tripsTable: {
        shape: p.one.shapesTable(),
        shapePoints: p.many.shapePointsTable(),
        events: p.many.eventsTable()
    },
    shapePointsTable: {
        trip: p.one.tripsTable({
            from: p.shapePointsTable.tripId,
            to: p.tripsTable.tripId
        })
    },
    shapesTable: {
        trip: p.one.tripsTable({
            from: p.shapesTable.tripId,
            to: p.tripsTable.tripId
        })
    },
    eventsTable: {
        trip: p.one.tripsTable({
            from: p.eventsTable.tripId,
            to: p.tripsTable.tripId
        })
    }
}))