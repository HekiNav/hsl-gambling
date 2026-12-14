"use client"
import Link from "vinext/shims/link";
import { SessionData } from "../lib/session";
import Button from "../components/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Card from "../components/card";
import { faBusSimple, faUser, faUserTie } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import { getBalance } from "../lib/transaction";

export default function UserMenu({ session }: { session: SessionData }) {
    const [userMenuOpen, setUserMenuOpen] = useState<boolean>(false)

    const [balance, setBalance] = useState<number | null>(null)

    useEffect(() => {
        getBalance().then(setBalance)
        let interval = setInterval(() => {
            getBalance().then(setBalance)
        }, 300_000)
        return () => clearInterval(interval)
    })

    return <>
        {!session.isLoggedIn && <Link href="/login/" className="ml-auto">
            <Button slim className="bg-white text-blue! min-w-min! md:text-2xl! text-sm!">
                Log in
            </Button>
        </Link>}
        {session.isLoggedIn && <>
            <div className="ml-auto text-white flex items-center md:gap-1 gap-0.5 relative">
                <FontAwesomeIcon size="lg" className="md:h-6! h-4!" icon={session.role == "admin" ? faUserTie : faUser}></FontAwesomeIcon>
                <button onBlur={() => setUserMenuOpen(false)} onFocus={() => setUserMenuOpen(true)} className="text-white font-round md:text-2xl text-md text-white flex items-center">
                    {session.username}
                </button>
                <div className="rounded-full bg-white px-1 md:px-2 md:py-0.5 gap-1 text-blue ml-1 flex items-center">
                    <FontAwesomeIcon size="lg" className="md:h-5! md:w-5! h-3! w-3!" icon={faBusSimple}></FontAwesomeIcon>
                    <span className="md:text-lg text-sm">{balance || ""}</span>
                </div>
                <Card hidden={!userMenuOpen} className="absolute w-max right-0 top-16/10">
                    <Link href={"/logout/"}>
                        <span className="font-medium text-blue md:text-md">Log out</span>
                    </Link>
                </Card>
            </div>
        </>}
    </>
}