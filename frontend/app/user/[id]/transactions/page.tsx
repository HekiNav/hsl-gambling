"use server"
import Button from "@/app/components/button"
import Card from "@/app/components/card"
import PageCard from "@/app/components/pageCard"
import PageSwitcher from "@/app/components/pageSwitcher"
import { Transaction } from "@/app/db/schema"
import getDB from "@/app/lib/db"
import { getSession } from "@/app/lib/session"
import Link from "vinext/shims/link"
import { redirect } from "vinext/shims/navigation"

export default async function TransactionsPage({ searchParams, params }: { searchParams: Promise<{ [key: string]: string | string[] | undefined}>, params: Promise<{id: string}> }) {
    const session = await getSession()
    if (!session.isLoggedIn || session.role !== "admin") {
        redirect("/")
    }
    const { page } = await searchParams
    const { id } = await params

    const db = getDB()

    const userData = await db.query.usersTable.findFirst({ where: { userId: Number(id) } })

    const transactions = await db.query.transactionsTable.findMany({
        where: {
            OR: [
                { toUserId: userData?.userId },
                { fromUserId: userData?.userId }
            ]
        },
        orderBy: {
            timestamp: "desc"
        },
        limit: 25,
        offset: 25 * ((Number(page) - 1) || 0)
    })
    if (!transactions || !userData) return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">Loading failed</h1>
            <p className="text-error">Failed to load</p>
        </PageCard>
    </>
    const DAY = 24 * 3600 * 1000
    return <>
        <PageCard>
            <h1 className="font-medium text-2xl font-round mb-8">Transaction history of user {userData.username}</h1>
            <PageSwitcher></PageSwitcher>
            <div className="flex flex-col gap-2">
                {...transactions.map((t, i) => {
                    const lastTransaction = i != 0 && transactions[i - 1]
                    const nextTransaction = i != transactions.length - 1 && transactions[i + 1]
                    console.log(lastTransaction && Math.floor(lastTransaction.timestamp.getTime() / DAY), Math.floor(t.timestamp.getTime() / DAY))

                    return <>
                        {(i == 0 || (lastTransaction && Math.floor(lastTransaction.timestamp.getTime() / DAY) !== Math.floor(t.timestamp.getTime() / DAY))) && <>
                            <h2 className="text-blue font-medium text-xl">{t.timestamp.toLocaleDateString()}</h2>
                        </>}
                        <Card noContainer className={`
                            py-4
                            ${isSameGame(lastTransaction, t) ? "mt-0 rounded-t-none border-t-0 pt-0" : ""}
                            ${isSameGame(nextTransaction, t) ? "-mb-2 rounded-b-none border-b-0 pb-0" : ""}
                            `}>
                            <div className={`flex flex-row justify-between items-center px-4`}>
                                {t.type == "bet" && <span>
                                    Bet on game
                                </span>}
                                {t.type == "payout" && <span>
                                    Won on game
                                </span>}
                                {t.type == "daily_bonus" && <span>
                                    Daily bonus
                                </span>}
                                {t.type == "user_transfer" && <span>
                                    Transfer to another user
                                </span>}
                                {t.type == "admin_grant" && <span>
                                    Grant from admin
                                </span>}
                                <span className={`
                                    font-narrow text-lg font-[400]
                                    ${transactionAmount(t) < 0 ? "text-error" : "text-green"}
                                    `}>
                                    {pm(transactionAmount(t))}
                                </span>
                            </div>
                            {isSameGame(lastTransaction, t) && <div className={`flex flex-row justify-between items-center px-4`}>
                                <span>
                                    Total
                                </span>
                                <span className={`
                                    font-narrow text-lg font-[400]
                                    ${transactionAmount(lastTransaction) + transactionAmount(t) < 0 ? "text-error" : "text-green"}
                                    `}>
                                    {pm(transactionAmount(lastTransaction) + transactionAmount(t))}
                                </span>
                            </div>}
                        </Card>
                    </>
                })}
                {transactions.length === 0 && <p className="mt-8">
                    No transactions {Number(page) > 1 && "on this page"}
                </p>}
            </div>
            <div className="my-8"></div>
            <PageSwitcher></PageSwitcher>
        </PageCard>
        <div className="mx-auto w-100 text-center font-round mb-16">
            <Link href={"/user/me/"}><Button className="mt-4 bg-white text-blue! border-30 border-1">Back to profile</Button></Link>
        </div>
    </>
}
function transactionAmount(t: Transaction | boolean): number {
    if (typeof t === "boolean") return 0
    if (t.fromUserId) return -t.amount
    return t.amount
}
function pm(n: number) {
    return `${n < 0 ? "-" : n > 0 ? "+" : ""}${Math.abs(n)}`
}
function isSameGame(t1?: Transaction | boolean, t2?: Transaction | boolean) {
    return typeof t1 !== "boolean" && typeof t2 !== "boolean" && t1?.gameId && t2?.gameId && t1.gameId === t2.gameId
}