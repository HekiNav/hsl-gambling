import { eq, sql } from "drizzle-orm";
import { Transaction, transactionsTable, usersTable } from "../db/schema";
import getDB from "./db";

export async function executeTransaction(transaction: Transaction) {
    const db = getDB()
    await db
        .insert(transactionsTable)
        .values(transaction)
    console.log(transaction)
    if (transaction.fromUserId) {
        await db.update(usersTable).set({
            balance: sql`${usersTable.balance} - ${transaction.amount}`
        }).where(eq(usersTable.userId, transaction.fromUserId))
    }
    if (transaction.toUserId) {
        await db.update(usersTable).set({
            balance: sql`${usersTable.balance} + ${transaction.amount}`
        }).where(eq(usersTable.userId, transaction.toUserId))
    }
}