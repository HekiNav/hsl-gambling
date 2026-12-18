"use server"

import { dailyBonusTable } from "../db/schema"
import getDB from "../lib/db"
import { getSession } from "../lib/session"
import { executeTransaction } from "../lib/transaction"


export async function claimDailyBonus(): Promise<{ error?: string, claimed: boolean }> {
    if (await isDailyBonusClaimed()) return { error: "Already claimed", claimed: true }
    const session = await getSession()
    if (!session.isLoggedIn) return {claimed: false, error: "Not logged in"}
    const db = getDB()
    const [dailyBonus] = await db
        .insert(dailyBonusTable)
        .values({
            claimedAt: new Date(Date.now()),
            date: dateToDateString(new Date()),
            userId: session.userId!
        })
        .returning()
    await executeTransaction({
        amount: 500,
        type: "daily_bonus",
        dailyBonusId: dailyBonus.dailyBonusId,
        toUserId: session.userId
    })
    return { claimed: true }
}
export async function isDailyBonusClaimed(): Promise<boolean | null> {
    const session = await getSession()
    if (!session.isLoggedIn) return null
    const db = getDB()
    const bonus = await db.query.dailyBonusTable.findFirst({
        columns: { claimedAt: true },
        where: {
            userId: session.userId,
            date: dateToDateString(new Date())
        },
    })
    console.log(bonus)
    return !!bonus
}
function dateToDateString(d: Date) {
    return `${d.getUTCFullYear()}-${(d.getUTCMonth() + 1).toString().padStart(2, "0")}-${d.getUTCDate().toString().padStart(2, "0")}`
}