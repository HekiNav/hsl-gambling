"use client"
import { useSession } from "@/app/hooks/session";
import { redirect } from "vinext/shims/navigation-errors";
import Card from "../components/card";
import Link from "vinext/shims/link";
import Button from "../components/button";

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
        desc: "You are given a bus that is about to arrive at a stop. Will it stop or drive past? You have to guess.",
        games: [
            {
                name: "Classic",
                desc: "Just the classic game",
                link: "/play/classic/"
            }
        ]
    },
    {
        name: "Race",
        desc: "Two vehicles are racing. Bet on which one beats the other in various statistics.",
        games: [
            {
                name: "Stops stopped at",
                desc: "Bet on which vehicle stops at more stops",
                link: "/play/race/?mode=stop_count"
            },
            {
                name: "Delay",
                desc: "Bet on which vehicle arrives to the terminus with more delay",
                link: "/play/race/?mode=total_delay"
            }
        ]
    }
]

export default function PlayPage() {
    const session = useSession()
    if (!session) redirect("/login/")
    return <>
        <main className="min-h-screen bg-white px-6 py-10 w-300 max-w-8/10 mx-auto shadow-lg">
            <section className="flex flex-col gap-8 px-12">
                <h1 className="text-blue text-4xl font-round font-medium">Play</h1>
                <p className="font-round text-xl">Choose a gamemode</p>
            </section>
            {...categories.map((c, i) =>
                <section key={i} className="flex flex-col gap-4 px-12 mt-8">
                    <h1 className="text-blue text-3xl font-round font-medium">{c.name}</h1>
                    <p className="font-round text-lg">{c.desc}</p>
                    <div className="w-full flex p-4 overflow-x-scroll gap-4 flex-row">
                        {...c.games.map((g, i) =>
                            <Card key={i} className="shadow-sm w-60" header={g.name}>
                                <p className="font-round text-lg mb-4">{g.desc}</p>
                                <Link className="mt-auto" href={g.link}><Button>Play</Button></Link>
                            </Card>
                        )}
                    </div>
                </section>
            )}
        </main>
    </>
}