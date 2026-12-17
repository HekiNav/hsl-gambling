import { defineRelations } from "drizzle-orm";
import * as schema from "@/app/db/schema"


export default defineRelations(schema, (r) => ({
    raceGameTable: {
        user: r.one.usersTable({
            from: r.raceGameTable.userId,
            to: r.usersTable.userId
        }),
        betTransaction: r.one.transactionsTable({
            from: r.raceGameTable.gameId,
            to: r.transactionsTable.gameId,
            where: { type: "bet" },
            optional: true
        }),
        payoutTransaction: r.one.transactionsTable({
            from: r.raceGameTable.gameId,
            to: r.transactionsTable.gameId,
            where: { type: "payout" },
            optional: true
        })
    },
    usersTable: {
        raceGames: r.many.raceGameTable(),
        transactionsFrom: r.many.transactionsTable({
            from: r.usersTable.userId,
            to: r.transactionsTable.fromUserId,
        }),
        transactionsTo: r.many.transactionsTable({
            from: r.usersTable.userId,
            to: r.transactionsTable.toUserId,
        })
    }
}))