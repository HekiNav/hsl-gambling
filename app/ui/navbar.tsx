import { ReactNode } from "react"
import Link from "vinext/shims/link"
import { getPlainSession } from "../lib/session"

export interface NavItem {
    path: string,
    content: ReactNode
}

const navItems: NavItem[] = [
    {
        content: "HSL Gambling",
        path: "/"
    }
]

export default function NavBar() {
    const session = getPlainSession()
    return <nav className="bg-blue w-full p-4 flex flex-row gap-4">
        {...navItems.map((n, i) =>
            <Link href={n.path}>
                <div className="font-round font-medium text-2xl text-white">
                    {n.content}
                </div>
            </Link>
        )}
        <Link href="/login" className="ml-auto">
            <button className="font-round font-medium text-xl text-blue bg-white px-2 py-1 rounded-full">
                Log in
            </button>
        </Link>
    </nav>
}