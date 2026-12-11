"use client"

import { AnyRaceGameAction, AnyRaceGameState, APITripWithRouteAndStop, race } from "@/app/actions/race"
import { startTransition, useActionState, useState } from "react"
import { useSearchParams } from "vinext/shims/navigation"
import { categories } from "../page"
import Button from "@/app/components/button"
import Card from "@/app/components/card"

export default function RaceGamePage() {

    const params = useSearchParams()
    console.log(params)

    const game = categories.find(c => c.id == "race")?.games.find(g => g.id == params.get("mode"))

    const [state, action, isPending] = useActionState<AnyRaceGameState, AnyRaceGameAction>(race, { step: "start" })

    const [bet, setBet] = useState<null | 0 | 1>()
    const [betAmount, setBetAmount] = useState<null | 0 | 1>()

    return <main className="w-full h-full">
        {state.step == "start" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-12">
                <h1 className="text-blue text-4xl font-round font-medium">Race: {game?.name}</h1>
                <p className="font-round text-xl">Start by pressing the button below</p>
                <Button className="w-80 text-3xl!" loading={isPending} onClick={() => startTransition(() => action({type: "start", mode: params.get("mode")!}))}>Start</Button>
            </section>
        </main>}
        {state.step == "bet_placing" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-12">
                <h1 className="text-blue text-4xl font-round font-medium">Place your bets</h1>
                <p className="font-round text-xl">{game?.winDesc}</p>
                <div className="flex flex-row justify-between gap-4 items-center">
                    <TripCard trip={state.trips[0]} bet={bet == 0} setBet={() => setBet(0)}></TripCard>
                    <span className="font-round text-blue text-4xl font-medium">vs</span>
                    <TripCard trip={state.trips[1]} bet={bet == 1} setBet={() => setBet(1)}></TripCard>
                </div>
            </section>
        </main>}
    </main>
}

function TripCard({trip, bet, setBet}: {trip: APITripWithRouteAndStop, bet: boolean, setBet: () => void}) {
    return <Card header={`Route ${trip.route.shortName || trip.route.longName}`} className="max-w-4/10 h-full">
        <p className="font-round">
            Departure time: <b className="font-medium">{trip.startTime.slice(0,5)}</b> <br />
            Route: <b className="font-medium">{trip.stops[0].name}</b> to <b className="font-medium">{trip.stops[trip.stops.length -1].name}</b>
        </p>
        <Button className={`w-full border-1 text-md! mt-8 transition-500 transition-all ${bet ? "bg-blue! text-white! border-transparent" : "border-30 bg-white! text-blue!"}`} onClick={setBet}>{bet ? "Selected" : "Select"}</Button>
    </Card>
}