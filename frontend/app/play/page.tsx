"use client"
import { useSession } from "@/app/hooks/session";
import { redirect } from "vinext/shims/navigation-errors";
import Card from "../components/card";
import Link from "vinext/shims/link";
import Button from "../components/button";

export interface GameCategory {
    games: GameCard[],
    name: string,
    id: string,
    desc: string
}

export interface GameCard {
    name: string,
    desc: string,
    id: string,
    link: string,
    winDesc: string
}

export const categories: GameCategory[] = [
    {
        name: "Race",
        desc: "Two vehicles are racing. Bet on which one beats the other in various statistics.",
        games: [
            {
                name: "Stops stopped at",
                desc: "Bet on which vehicle stops at more stops",
                link: "/play/race/?mode=stop_count",
                id: "stop_count",
                winDesc: "The vehicle that stops more times wins"
            },
            {
                name: "Traffic light priority",
                desc: "Bet on which vehicle gets more traffic light priorities",
                link: "/play/race/?mode=tlp_accepted",
                id: "tlp_accepted",
                winDesc: "The vehicle that gets more traffic light priorities wins"
            },
            {
                name: "Delay",
                desc: "Bet on which vehicle arrives to the terminus with more delay",
                link: "/play/race/?mode=total_delay",
                id: "total_delay",
                winDesc: "The vehicle with the MOST delay wins"
            },
            {
                name: "Waiting time",
                desc: "Bet on which vehicle spends more time waiting (not moving)",
                link: "/play/race/?mode=total_wait",
                id: "total_wait",
                winDesc: "The vehicle with the MOST waiting time wins"
            },
            {
                name: "Waiting time",
                desc: "Bet on which vehicle spends more time waiting (not moving)",
                link: "/play/race/?mode=total_wait",
                id: "total_wait",
                winDesc: "The vehicle with the MOST waiting time wins"
            }
        ],
        id: "race"
    },
    {
        name: "Classic (not available yet)",
        desc: "You are given a bus that is about to arrive at a stop. Will it stop or drive past? You have to guess.",
        games: [
            {
                name: "Classic",
                desc: "Just the classic game",
                link: "/play/classic/?mode=classic",
                id: "classic",
                winDesc: "You win if the bus stops"
            }
        ],
        id: "classic"
    },
]

export default function PlayPage() {
    const session = useSession()
    if (!session.isLoggedIn) redirect("/login/")
    return <>
        <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-4 md:px-12">
                <h1 className="text-blue text-4xl font-round font-medium">Play</h1>
                <p className="font-round text-xl">Choose a gamemode</p>
            </section>
            {...categories.map((c, i) =>
                <section key={i} className="flex flex-col gap-4 px-4 md:px-12 mt-8">
                    <h1 className="text-blue text-3xl font-round font-medium">{c.name}</h1>
                    <p className="font-round text-lg">{c.desc}</p>
                    <div className="w-full overflow-x-scroll">
                        <div className="w-max flex p-4 md:overflow-x-scroll overflow-hidden gap-4 flex-col md:flex-row">
                            {...c.games.map((g, i) =>
                                <Card key={i} className="shadow-sm w-60" header={g.name}>
                                    <p className="font-round text-lg mb-4">{g.desc}</p>
                                    <Link className="mt-auto" href={g.link}><Button>Play</Button></Link>
                                </Card>
                            )}
                        </div>
                    </div>

                </section>
            )}
        </main>
    </>
}