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
    return <>
        <TransactionView transactions={transactions}></TransactionView>
        <div className="mx-auto w-100 text-center font-round mb-16">
            <Link href={"/admin/"}><Button className="mt-4 bg-white text-blue! border-30 border-1">Back to admin</Button></Link>
        </div>
    </>
}
