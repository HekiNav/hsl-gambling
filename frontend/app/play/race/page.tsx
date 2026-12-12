"use client"

import { AnyRaceGameAction, AnyRaceGameState, APITripWithRouteAndStop, race } from "@/app/actions/race"
import { memo, startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react"
import { redirect, useSearchParams } from "vinext/shims/navigation"
import { categories } from "../page"
import Button from "@/app/components/button"
import Card from "@/app/components/card"
import Input from "@/app/components/input"
import { useSession } from "@/app/hooks/session"
import { RaceType } from "@/app/db/schema"
import 'maplibre-gl/dist/maplibre-gl.css'
import { Map, MapRef } from '@vis.gl/react-maplibre';
import { score } from "@/app/lib/race"
import { decode, encodingConfig } from "@/app/lib/encoding"
import { dateStringtoEpoch } from "@/app/lib/util"

export default function RaceGamePage() {

    const params = useSearchParams()
    const session = useSession()
    if (!session.isLoggedIn) {
        redirect("/login/")
    }

    const game = categories.find(c => c.id == "race")?.games.find(g => g.id == params.get("mode"))

    const [state, action, isPending] = useActionState<AnyRaceGameState, AnyRaceGameAction>(race, { step: "start" })

    const [bet, setBet] = useState<null | 0 | 1>()
    const [betAmount, setBetAmount] = useState<number | null>(100)
    const [raceTime, setRaceTime] = useState<number>(Date.now())

    useEffect(() => {
        if (state.step != "bet_placed") return
        const start = Math.min(...state.trips.map(t => dateStringtoEpoch(t.shape?.startTime!)))
        const end = Math.max(...state.trips.map(t => dateStringtoEpoch(t.shape?.endTime!)))
        console.log(state.trips)
        let i = 0
        let timeout = setInterval(() => {
            setRaceTime((start + i * 6_000))
            i++
            if (start + i * 6_000 > end) clearInterval(timeout)
        }, 100)
        setRaceTime(start)
        return () => clearInterval(timeout)
    }, [state])

    return <main className="w-full h-full">
        {state.step == "start" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-12">
                <h1 className="text-blue text-4xl font-round font-medium">Race: {game?.name}</h1>
                <p className="font-round text-xl">Start by pressing the button below</p>
                <p className="text-error">{state?.error}</p>
                <Button className="w-80 text-3xl!" loading={isPending} onClick={() => startTransition(() => action({ type: "start", mode: params.get("mode")! }))}>Start</Button>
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
                <div className="flex flex-row justify-start gap-4 items-center">
                    <Input disabled={isPending} type="number" id="bet_amount" value={betAmount || ""} onChange={(e) => setBetAmount(e.target.value ? Number(e.target.value) : null)}></Input>
                    <Button disabled={isPending} slim className="min-w-min!" onClick={() => setBetAmount(10)}>10</Button>
                    <Button disabled={isPending} slim className="min-w-min!" onClick={() => setBetAmount(100)}>100</Button>
                    <Button disabled={isPending} slim className="min-w-min!" onClick={() => setBetAmount(1000)}>1000</Button>
                    <Button disabled={isPending} slim className="min-w-min!" onClick={() => setBetAmount(state.balance)}>All in</Button>
                </div>
                <p className="text-error">{state?.error}</p>
                <Button loading={isPending} className="min-w-min!" onClick={() => {
                    if (!betAmount || bet === null || bet === undefined) return alert("Please select a trip and enter a valid amount")
                    startTransition(() => action({ type: "bet", betAmount: betAmount, betTarget: bet }))
                }}>Place bet</Button>
            </section>
        </main>}
        {state.step == "bet_placed" && <main className="bg-white px-6 py-10 md:w-400 md:max-w-10/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-12">
                <h1 className="text-blue text-3xl font-round font-medium">{game?.winDesc}</h1>
                <p className="text-error">{state?.error}</p>
                <div className="flex flex-row justify-between gap-4 items-center">
                    <span>{new Date(raceTime).getHours()}:{new Date(raceTime).getMinutes().toString().padStart(2, "0")}</span>
                </div>
                <div className="flex flex-row justify-between gap-4 items-center">
                    <TripMapCard trip={state.trips[0]} mode={game?.id as RaceType} time={raceTime}></TripMapCard>
                    <span className="font-round text-blue text-4xl font-medium">vs</span>
                    <TripMapCard trip={state.trips[1]} mode={game?.id as RaceType} time={raceTime}></TripMapCard>
                </div>
            </section>
        </main>}
    </main>
}

function TripCard({ trip, bet, setBet }: { trip: APITripWithRouteAndStop, bet: boolean, setBet: () => void }) {
    return <Card header={`Route ${trip.route.shortName || trip.route.longName}`} className="max-w-4/10 h-full">
        <p className="font-round">
            Departure time: <b className="font-medium">{trip.startTime.slice(0, 5)}</b> <br />
            Route: <b className="font-medium">{trip.stops[0].name}</b> to <b className="font-medium">{trip.stops[trip.stops.length - 1].name}</b>
        </p>
        <Button className={`w-full border-1 text-md! mt-8 transition-500 transition-all ${bet ? "bg-blue! text-white! border-transparent" : "border-30 bg-white! text-blue!"}`} onClick={setBet}>{bet ? "Selected" : "Select"}</Button>
    </Card>
}
const MemoedMap = memo(Map)
function TripMapCard({ trip, mode, time }: { trip: APITripWithRouteAndStop, mode: RaceType, time: number }) {
    const shape = useMemo(() => decode(trip.shape?.data || "", encodingConfig), [trip])
    const filteredShape = shape.filter(s => s.time <= time / 1000)
    const lastPoint = filteredShape[filteredShape.length - 1]
    const map = useRef<MapRef>(null)
    useEffect(() => {
        console.log(lastPoint, filteredShape)
        if (!lastPoint) return
        map.current?.setCenter([lastPoint.lng, lastPoint.lat])
    }, [time])
    return <Card header={`Route ${trip.route.shortName || trip.route.longName}`} className="grow h-full">
        <div className="w-auto -mx-4 -mt-4 mb-4">
            <Map
                interactive={true}
                ref={map}
                initialViewState={{
                    zoom: 14,
                    latitude: 60,
                    longitude: 24
                }}
                attributionControl={false}
                style={{ width: "100%", height: "60vh" }}
                mapStyle="/map_style.json"
            />
        </div>

        <div className="font-round">
            {mode == "stop_count" && <>
                <h2 className="w-full text-center text-lg font-round">Stops</h2>
                <div className="w-full text-center text-2xl font-medium font-round text-blue">
                    {score(mode, trip, shape, time)}
                </div>
            </>}
        </div>
    </Card>
}