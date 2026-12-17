"use server"
import { eq, sql } from "drizzle-orm";
import { Transaction, transactionsTable, usersTable } from "../db/schema";
import getDB from "./db";
import { getSession } from "./session";

export async function executeTransaction(transaction: Omit<Transaction, "timestamp">) {
    const db = getDB()
    const [t] = await db
        .insert(transactionsTable)
        .values({ ...transaction, timestamp: new Date(Date.now()) }).returning()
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
    return t.transactionId
}
export async function getBalance() {
    const { userId } = await getSession()
    const db = getDB()
    const data = (await db.query.usersTable.findFirst({ where: { userId }, columns: { balance: true } }))?.balance
    return data === undefined ? null : data
}