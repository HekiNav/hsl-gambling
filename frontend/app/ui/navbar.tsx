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
        content: <span className="md:text-2xl text-xl">HSL Gambling</span>,
        path: "/"
    },
    {
        content: "Play",
        path: "/play/"
    }
]

export default function NavBar() {
    const session = use(getPlainSession())
    console.log(session)
    return <nav className="bg-blue w-full p-4 flex flex-row md:gap-4 gap-2 h-16 items-center">
        {...navItems.map((n, i) =>
            <>
                <Link href={n.path}>
                    <div className={`font-round font-medium md:text-xl text-md text-white`}>
                        {n.content}
                    </div>
                </Link>
                {i != navItems.length -1 && <div className="w-0 h-full rounded bg-white">

                </div>}
            </>
        )}
        {!session.isLoggedIn && <Link href="/login/" className="ml-auto">
            <Button slim className="bg-white text-blue! min-w-min! md:text-2xl! text-sm!">
                Log in
            </Button>
        </Link>}
        {session.isLoggedIn && <>
            <div className="ml-auto text-white flex items-center md:gap-1 gap-0.5">
                <FontAwesomeIcon size="lg" className="md:h-6! h-4!" icon={session.role == "admin" ? faUserTie : faUser}></FontAwesomeIcon>
                <div className="text-white font-round md:text-2xl text-md text-white flex items-center">
                    {session.username}
                </div>
            </div>
            <Link href="/logout/">
                <Button slim className="bg-white text-blue! min-w-min! md:text-2xl! text-sm!">
                    Log out
                </Button>
            </Link>
        </>}
    </nav>
}