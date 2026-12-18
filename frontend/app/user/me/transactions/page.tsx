"use server"
import Button from "@/app/components/button"
import Card from "@/app/components/card"
import PageCard from "@/app/components/pageCard"
import PageSwitcher from "@/app/components/pageSwitcher"
import { Transaction } from "@/app/db/schema"
import getDB from "@/app/lib/db"
import { getSession } from "@/app/lib/session"
import TransactionView from "@/app/ui/transactions"
import Link from "vinext/shims/link"
import { redirect } from "vinext/shims/navigation"

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
    const session = await getSession()
    if (!session.isLoggedIn) {
        redirect("/")
    }
    const { page } = await searchParams

    const db = getDB()
    const transactions = await db.query.transactionsTable.findMany({
        where: {
            OR: [
                { toUserId: session.userId },
                { fromUserId: session.userId }
            ]
        },
        orderBy: {
            timestamp: "desc"
        },
        limit: 25,
        offset: 25 * ((Number(page) - 1) || 0)
    })
    if (!transactions) return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">{session.username} (you)</h1>
            <p className="text-error">Failed to load</p>
        </PageCard>
    </>
    return <>
        <TransactionView transactions={transactions}></TransactionView>
        <div className="mx-auto w-100 text-center font-round mb-16">
            <Link href={"/user/me/"}><Button className="mt-4 bg-white text-blue! border-30 border-1">Back to profile</Button></Link>
        </div>
    </>
}