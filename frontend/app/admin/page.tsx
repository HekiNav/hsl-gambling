"use server"

import PageCard from "../components/pageCard"
import getDB from "../lib/db"
import { AdminUser } from "./admin_user"

export default async function AdminView() {
    const db = getDB()
    const userData = await db.query.usersTable.findMany()
    if (!userData) return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">Users</h1>
            <p className="text-error">Failed to load</p>
        </PageCard>
    </>
    return <>
        <PageCard className="w-8/10! max-w-1000!">
            <h1 className="text-g font-medium text-3xl font-round mb-8">Users</h1>
            <div className="flex flex-row flex-wrap gap-4">
                {...userData.map((u, i) => <AdminUser key={i} user={u}></AdminUser>)}
            </div>
        </PageCard>
    </>
}
