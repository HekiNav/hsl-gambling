"use server"
import Button from "@/app/components/button"
import PageCard from "@/app/components/pageCard"
import { PlainUser } from "@/app/db/schema"
import { useSession } from "@/app/hooks/session"
import getDB from "@/app/lib/db"
import { getSession } from "@/app/lib/session"
import { UserDeleteForm } from "@/app/ui/userdelete"
import UserDetails from "@/app/ui/userdetails"
import { UserEditForm } from "@/app/ui/useredit"
import { redirect } from "vinext/shims/navigation"

export default async function LoginPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const session = await getSession()
    if (!session.isLoggedIn) {
        redirect("/")
    }
    const { id } = await params
    const db = getDB()
    const userData = await db.query.usersTable.findFirst({ where: { userId: Number(id) } })
    if (!userData) return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">User</h1>
            <p className="text-error">Failed to load</p>
        </PageCard>
    </>
    const plainUserData = Object.fromEntries(Object.entries(userData).filter(([k]) => k != "email" && k != "password" && k != "role")) as PlainUser
    return <>
        <PageCard>
            <UserDetails data={plainUserData}></UserDetails>
        </PageCard>
    </>
}
