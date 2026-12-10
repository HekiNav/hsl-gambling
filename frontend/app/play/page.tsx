"use client"
import { useSession } from "@/app/hooks/session";
import { redirect } from "vinext/shims/navigation-errors";

export interface GameCategory {
    games: GameCard[],
    name: string,
    desc: string
}

export interface GameCard {
    name: string,
    desc: string,
    link: string
}

const categories: GameCategory[] = [
    {
        name: "Classic",
        desc: "",
        games: [
            {
                name: "Classic",
                desc: "",
                link: "/play/classic/"
            }
        ]
    },
    {
        name: "Race",
        desc: "Two vehicles are racing. Bet on which one beats the other in various things.",
        games: [
            {
                name: "Stops stopped at",
                desc: "Bet on which vehicle stops at more stops",
                link: "/play/race/?stop_count"
            },
            {
                
            }
        ]
    }
]

export default function PlayPage() {
    const session = useSession()
    if (!session) redirect("/login/")
    return <>
        <main className="min-h-screen bg-white px-6 py-10 w-400 max-w-8/10 mx-auto shadow-lg">
            <section className="flex flex-col gap-8 px-12">
                <h1 className="text-blue text-3xl font-round font-medium">Play</h1>
                <p className="font-round text-lg">Choose a gamemode</p>
            </section>
        </main>
    </>
}