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
import Link from "vinext/shims/link"
import { redirect } from "vinext/shims/navigation"

export default async function ProfilePage() {
    const session = await getSession()
    if (!session.isLoggedIn) {
        redirect("/")
    }
    const db = getDB()
    const userData = await db.query.usersTable.findFirst({ where: { userId: session.userId } })
    if (!userData) return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">{session.username} (you)</h1>
            <p className="text-error">Failed to load</p>
        </PageCard>
    </>
    const plainUserData = Object.fromEntries(Object.entries(userData).filter(([k]) => k != "email" && k != "password" && k != "role")) as PlainUser
    return <>
        <PageCard>
            <UserDetails data={plainUserData}></UserDetails>
            <br />
            <br />
            <br />
            <br />
            <br />
            <h1 className="text-g font-medium text-2xl font-round mb-8">Edit user data</h1>
            <UserEditForm data={userData}></UserEditForm>
            <h1 className="text-g font-medium text-2xl font-round mb-8 mt-16">Delete user</h1>
            <UserDeleteForm></UserDeleteForm>
        </PageCard>
        <div className="mx-auto w-100 text-center font-round mb-16">
            <Link href={"/user/me/transactions/"}><Button className="mt-4 bg-white text-blue! border-30 border-1">View transactions</Button></Link>
        </div>
    </>
}
