import { ReactNode, use } from "react"
import Link from "vinext/shims/link"
import { getPlainSession } from "../lib/session"
import Button from "../components/button"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faUser, faUserTie } from "@fortawesome/free-solid-svg-icons"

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
    const session = use(getPlainSession())
    console.log(session)
    return <nav className="bg-blue w-full p-4 flex flex-row gap-4 h-16 items-center">
        {...navItems.map((n, i) =>
            <Link href={n.path}>
                <div className="font-round font-medium text-2xl text-white">
                    {n.content}
                </div>
            </Link>
        )}
        {!session.isLoggedIn && <Link href="/login/" className="ml-auto">
            <Button slim className="bg-white text-blue! min-w-min!">
                Log in
            </Button>
        </Link>}
        {session.isLoggedIn && <>
            <div className="ml-auto text-white flex items-center gap-1">
                <FontAwesomeIcon size="lg" icon={session.role == "admin" ? faUserTie : faUser}></FontAwesomeIcon>
                <div className="text-white font-round text-2xl text-white flex items-center">
                    {session.username}
                </div>
            </div>
            <Link href="/logout/">
                <Button slim className="bg-white text-blue! min-w-min!">
                    Log out
                </Button>
            </Link>
        </>}
    </nav>
}