"use server"
import { ReactNode, use } from "react"
import Link from "vinext/shims/link"
import { getPlainSession } from "../lib/session"
import UserMenu from "./usermenu"

export interface NavItem {
    path: string,
    content: ReactNode
}

const navItems: NavItem[] = [
    {
        content: <span className="md:text-2xl text-xl">HSL Gambling</span>,
        path: "/"
    },
    {
        content: "Play",
        path: "/play/"
    }
]

export default async function NavBar() {
    const session = await getPlainSession()
    return <nav className="bg-blue w-full p-4 flex flex-row md:gap-4 gap-2 h-16 items-center">
        {...(session.role == "admin" ? [...navItems, {content: "Admin", path: "/admin/"}] : navItems).map((n, i) =>
            <>
                <Link href={n.path} className={`font-round font-medium md:text-xl text-md text-white! shrink text-nowrap w-min`}>
                    {n.content}
                </Link>
                {i != navItems.length - 1 && <div className="w-0 h-full rounded bg-white">

                </div>}
            </>
        )}
        <UserMenu session={session}></UserMenu>

    </nav>
}