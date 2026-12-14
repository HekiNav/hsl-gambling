"use client"
import PageCard from "../components/pageCard";
import { useSession } from "../hooks/session";
import { redirect } from "vinext/shims/navigation-errors";
import { LogoutForm } from "../ui/logout";

export default function LoginPage() {
    const session = useSession()
    if (!session) redirect("/login/")
    return <>
        <PageCard>
            <h1 className="text-g font-medium text-3xl font-round mb-8">Log out</h1>
            <LogoutForm></LogoutForm>
        </PageCard>
    </>
}