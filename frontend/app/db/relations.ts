import { defineRelations } from "drizzle-orm";
import * as schema from "@/app/db/schema"


export default defineRelations(schema, (r) => ({
    raceGameTable: {
        user: r.one.usersTable()
    },
    usersTable: {
        raceGames: r.many.raceGameTable()
    }
}))