"use client"
import Button from "@/app/components/button"
import PageCard from "@/app/components/pageCard"
import { useSession } from "@/app/hooks/session"
import { UserEditForm } from "@/app/ui/useredit"
import { redirect } from "vinext/shims/navigation"

export default function LoginPage() {
    const session = useSession()
    if (!session.isLoggedIn) redirect("/")

    return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">{session.username} (you)</h1>
            <h1 className="text-g font-medium text-2xl font-round mb-8">Edit user</h1>
            <UserEditForm {...session}></UserEditForm>
            <h1 className="text-g font-medium text-2xl font-round mb-8 mt-16">Delete user</h1>
            <form action={() => {}}>
                <p>This is permanent and non-reversible. All of your data will be deleted immideately.</p>
                <div className="flex md:flex-row flex-col gap-4 mt-8">
                    <Button className="bg-error" type="submit">Delete user</Button>
                </div>
            </form>
        </PageCard>
        <div className="mx-auto w-100 text-center font-round">
            <Button className="mt-4 bg-white text-blue! border-30 border-1">View transactions</Button>
        </div>
    </>
}