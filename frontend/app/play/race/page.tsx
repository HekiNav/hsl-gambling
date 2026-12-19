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
import { Layer, Map, MapRef, Source } from '@vis.gl/react-maplibre';
import { filter, score } from "@/app/lib/race"
import { decode, encodingConfig } from "@/app/lib/encoding"
import { dateStringtoEpoch, getRouteColor, invLerp, lerp } from "@/app/lib/util"
import * as GEOJson from "geojson"
import { GeoJSONSource, LngLatBounds, setWorkerUrl } from "maplibre-gl"
import Link from "vinext/shims/link"
import { useBalance } from "@/app/hooks/balance"
import { faBusSimple } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
setWorkerUrl("/maplibre-gl-worker.js")

const fps = 60

export default function RaceGamePage() {

    const params = useSearchParams()
    const session = useSession()
    if (!session.isLoggedIn) {
        redirect("/login/")
    }
    const { updateBalance } = useBalance()

    const game = categories.find(c => c.id == "race")?.games.find(g => g.id == params.get("mode"))

    const [state, action, isPending] = useActionState<AnyRaceGameState, AnyRaceGameAction>(race, { step: "start" })

    const [bet, setBet] = useState<null | number>(null)
    const [betAmount, setBetAmount] = useState<number | null>(100)
    const [raceTime, setRaceTime] = useState<number | null>(Date.now())
    const [raceSpeed, setRaceSpeed] = useState<number>(1)
    const [raceComplete, setRaceComplete] = useState<boolean>(false)

    useEffect(() => {
        if (state.step == "bet_placing") {
            setRaceComplete(false)
            setRaceTime(null)
        }
        if (state.step == "results") {
            updateBalance()
            setRaceTime(null)
        }
        if (state.step != "bet_placed") return
        updateBalance()
        setBet(null)
        const start = Math.min(...state.trips.map(t => dateStringtoEpoch(t.shape?.startTime!)))
        const end = Math.max(...state.trips.map(t => dateStringtoEpoch(t.shape?.endTime!)))
        let i = raceTime ? (raceTime - start) / (60_000 / fps) : 0
        if (!raceTime) setRaceTime(start)
        let timeout = setInterval(() => {
            setRaceTime((start + i * (60_000 / fps)))
            i += raceSpeed
            if (start + (i - 10) * (60_000 / fps) > end) {
                clearInterval(timeout)
                setRaceComplete(true)
            }
        }, 1000 / fps)
        return () => clearInterval(timeout)
    }, [state, raceSpeed])

    return <main className="w-full h-full">
        {state.step == "start" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-4 md:px-12 md:pb-0 pb-16">
                <h1 className="text-blue text-4xl font-round font-medium">Race: {game?.name}</h1>
                <p className="font-round text-xl">Choose a risk level. Winning with 2 trips earns a 2x multiplier, winning with 3 trips is 3x and so on. </p>
                <p className="text-error">{state?.error}</p>
                {[2, 3, 4].map((n, i) =>
                    <Button key={i} className="w-60 text-xl!" loading={isPending} onClick={() => startTransition(() => action({ type: "start", mode: params.get("mode")!, tripCount: n }))}>Start with {n} trips</Button>
                )}
            </section>
        </main>}
        {state.step == "bet_placing" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 md:px-4 md:px-12 px-4 md:pb-0 pb-16">
                <h1 className="text-blue text-4xl font-round font-medium">Place your bets</h1>
                <p className="font-round text-xl">{game?.winDesc}</p>
                <div className="flex md:flex-row flex-col justify-start gap-4 items-center flex-wrap">
                    {...state.trips.flatMap((t, i) => 
                        /* i != 0 && <span className="font-round text-blue text-4xl font-medium text-center">vs</span> */
                        <TripCard key={i} trip={t} bet={bet == i} setBet={() => setBet(i)}></TripCard>
                    )}
                </div>
                <div className="flex md:flex-row flex-col justify-start gap-4 items-center">
                    <Input disabled={isPending} type="number" id="bet_amount" value={betAmount || ""} onChange={(e) => setBetAmount(e.target.value ? Number(e.target.value) : null)}></Input>
                    <div className="w-full shrink flex flex-row gap-1 md:justify-start justify-center">
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => betAmount && betAmount % 10 == 0 && betAmount < 100 ? setBetAmount(betAmount + 10) : setBetAmount(10)}>10</Button>
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => betAmount && betAmount % 100 == 0 && betAmount < 1000 ? setBetAmount(betAmount + 100) : setBetAmount(100)}>100</Button>
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => betAmount && betAmount % 1000 == 0 && betAmount < 10000 ? setBetAmount(betAmount + 1000) : setBetAmount(1000)}>1000</Button>
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => setBetAmount(state.balance)}>All in</Button>
                    </div>
                </div>
                <p className="text-error">{state?.error}</p>
                <Button loading={isPending} className="min-w-min!" onClick={() => {
                    if (!betAmount || bet === null || bet === undefined) return alert("Please select a trip and enter a valid amount")
                    startTransition(() => action({ type: "bet", betAmount: betAmount, betTarget: bet }))
                }}>Place bet</Button>
            </section>
        </main>}
        {state.step == "bet_placed" && <main className="bg-white px-6 py-10 md:w-400 md:max-w-10/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-4 md:px-12 md:pb-0 pb-16">
                <div className="flex flex-row justify-between gap-4 items-center justify-between">
                    <h1 className="text-blue text-3xl font-round font-medium">{game?.winDesc}</h1>
                    <span className="font-medium text-2xl rounded-full text-white p-2 bg-blue px-4 w-25 text-center">{new Date(raceTime || 0).getHours()}:{new Date(raceTime || 0).getMinutes().toString().padStart(2, "0")}</span>
                </div>
                {state.error && <p className="text-error">{state?.error}</p>}
                <div className="flex flex-col md:flex-row justify-center gap-4 items-center flex-wrap mb-16">
                    {...state.trips.flatMap((t, i) => 
                        /* i != 0 && <span className="font-round text-blue text-4xl font-medium text-center">vs</span> */
                        <TripMapCard key={i} speed={raceSpeed} trip={t} mode={game?.id as RaceType} time={raceTime || 0} bet={state.betTarget == i}></TripMapCard>
                    
                    )}
                </div>
                <div className="fixed w-screen bottom-0 flex p-8 left-0">
                    <Button className={`w-80 text-3xl! mx-auto select-none ${raceSpeed != 1 ? "bg-lightblue!" : ""}`} hidden={raceComplete} onTouchStart={() => setRaceSpeed(3)} onTouchEnd={() => setRaceSpeed(1)} onMouseDown={(e) => setRaceSpeed(e.shiftKey ? 10 : 3)} onMouseUp={() => setRaceSpeed(1)} onMouseLeave={() => setRaceSpeed(1)}>Speed up</Button>
                    <Button className="w-80 text-3xl! mx-auto" hidden={!raceComplete} loading={isPending} onClick={() => startTransition(() => action({ type: "payout" }))}>Next</Button>
                </div>
            </section>
        </main>}
        {state.step == "results" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-4 md:px-12 md:pb-0 pb-16">
                <h1 className="text-blue text-4xl font-round font-medium">Results</h1>
                <p className="font-round text-xl">
                    {state.winState === 2 && <>You bet correctly and won <span className="text-blue">{state.payout}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon></>}
                    {state.winState === 1 && <>The trips tied so you got your bet of <span className="text-blue">{state.payout}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon> back</>}
                    {state.winState === 0 && "Your bet lost. Better luck next time"}
                </p>
                <p className="text-error">{state?.error}</p>
                <div className="flex flex-col gap-4 md:flex-row flex-wrap md:justify-start justify-center items-center w-full">
                    <Button className="w-fit!" loading={isPending} onClick={() => startTransition(() => action({ type: "start", mode: state.mode, tripCount: state.tripCount }))}>Play Again</Button>
                    <Link href="/play/"><Button disabled={isPending} className="w-fit!">Change gamemode</Button></Link>
                </div>
            </section>
        </main>}
    </main>
}

function TripCard({ trip, bet, setBet }: { trip: APITripWithRouteAndStop, bet: boolean, setBet: () => void }) {
    return <Card header={`Route ${trip.route.shortName || trip.route.longName}`} className="md:max-w-[45%] w-full h-full! grow pb-auto">
        <p className="font-round text-md">
            Departure time: <b className="font-medium">{trip.startTime.slice(0, 5)}</b> <br />
            Route: <b className="font-medium">{trip.stops[0].name}</b> to <b className="font-medium">{trip.stops[trip.stops.length - 1].name}</b>
        </p>
        <Button className={`w-full border-1 text-md! mt-8 transition-500 transition-all ${bet ? "bg-blue! text-white! border-transparent" : "border-30 bg-white! text-blue!"}`} onClick={setBet}>{bet ? "Selected" : "Select"}</Button>
    </Card>
}

function TripMapCard({ trip, mode, time, bet, speed }: { trip: APITripWithRouteAndStop, mode: RaceType, time: number, bet: boolean, speed: number }) {
    const shape = useMemo(() => decode(trip.shape?.data || "", encodingConfig), [trip])
    const filteredShape = shape.filter(s => s.time <= time / 1000)
    const lastPoint = filteredShape[filteredShape.length - 1]
    const nextPoint = lastPoint && shape[filteredShape.length]
    const progress = lastPoint && invLerp(lastPoint?.time * 1000 || time - 1, nextPoint?.time * 1000 || time + 1, time)
    const interpolatedShape = progress ? [...filteredShape, { lng: lerp(lastPoint?.lng, nextPoint?.lng, progress), lat: lerp(lastPoint?.lat, nextPoint?.lat, progress) }] : filteredShape
    const currPoint = interpolatedShape[interpolatedShape.length - 1]
    const map = useRef<MapRef>(null)
    const [completed, setCompleted] = useState<boolean>(false)
    useEffect(() => {
        if (shape.length === filteredShape.length && !completed) {
            setCompleted(true)
            setTimeout(() => {
                const bounds = shape.reduce((p, c) => p.extend(c), new LngLatBounds(shape[0], shape[0]))
                map.current?.fitBounds(bounds, {
                    animate: true,
                    essential: true,
                    duration: 2000,
                    padding: 100,
                })
            }, 500)
        }
        if (!currPoint || !currPoint.lat || !currPoint.lng) return
        map.current?.panTo([currPoint.lng, currPoint.lat], { duration: 100 / speed, animate: true, essential: true });
        (map.current?.getSource("trip") as GeoJSONSource)?.setData(geojson)
    }, [time])

    const geojson: GEOJson.FeatureCollection = {
        type: "FeatureCollection",
        features: [
            {
                type: "Feature",
                geometry: {
                    type: "LineString",
                    coordinates: (interpolatedShape || []).map(s => [s.lng, s.lat])
                },
                properties: {
                    type: "shape"
                }
            },
            {
                type: "Feature",
                geometry: {
                    type: "Point",
                    coordinates: [currPoint?.lng || 60, currPoint?.lat || 25]
                },
                properties: {
                    type: "non-poi"
                }
            },
            ...(filter(mode, trip, shape, time).flatMap((a, i) => a.map<GeoJSON.Feature<GeoJSON.Point, { type: "poi" | "non-poi" }>>(poi => ({
                type: "Feature",
                geometry: {
                    type: "Point",
                    coordinates: [poi?.lng || 25, poi?.lat || 60]
                },
                properties: {
                    type: i == 0 ? "poi" : "non-poi"
                }
            }))))
        ]
    }

    return <Card header={`Route ${trip.route.shortName || trip.route.longName} ${bet ? "(Your bet)" : ""} ${filteredShape.length == 0 ? `(Departs in ${Math.round((shape[0].time * 1000 - time) / 60_000)} min)` : ""}`} className="grow h-full w-full md:max-w-[45%]!">
        <div className="w-auto -mx-4 -mt-4 mb-4">
            <Map
                interactive={false}
                ref={map}
                initialViewState={{
                    zoom: 13,
                    latitude: shape[0].lat,
                    longitude: shape[0].lng
                }}
                attributionControl={false}
                style={{ width: "100%", height: "50vh" }}
                mapStyle="/map_style.json"
            >
                <Source id="trip" type="geojson" data={{ type: "FeatureCollection", features: [] }}>
                    <Layer type="line" filter={["==", ["get", "type"], "shape"]}
                        paint={{
                            "line-width": 5,
                            "line-color": getRouteColor(trip.route.type),
                        }}
                        layout={{
                            "line-cap": "round",
                            "line-join": "round"
                        }} />
                    <Layer type="circle" filter={["==", ["get", "type"], "non-poi"]}
                        paint={{
                            "circle-color": getRouteColor(trip.route.type),
                            "circle-radius": 6,
                        }}
                    />
                    <Layer type="circle" filter={["==", ["get", "type"], "poi"]}
                        paint={{
                            "circle-color": getRouteColor(trip.route.type),
                            "circle-radius": 10,
                        }}
                    />
                    <Layer type="circle" filter={["==", ["get", "type"], "poi"]}
                        paint={{
                            "circle-color": "white",
                            "circle-radius": 6,
                        }}
                    />
                </Source>

            </Map>
        </div>

        <div className="font-round">
            {mode == "stop_count" && <>
                <h2 className="w-full text-center text-lg font-round">Stops</h2>
                <div className="w-full text-center text-2xl font-medium font-round text-blue">
                    {score(mode, trip, shape, time)}
                </div>
            </>}
            {mode == "tlp_accepted" && <>
                <h2 className="w-full text-center text-lg font-round">Traffic light priorities</h2>
                <div className="w-full text-center text-2xl font-medium font-round text-blue">
                    {score(mode, trip, shape, time)}
                </div>
            </>}
            {mode == "total_delay" && <>
                <h2 className="w-full text-center text-lg font-round">Delay</h2>
                <div className="w-full text-center text-2xl font-medium font-round text-blue">
                    {secondsToDelay(score(mode, trip, shape, time))}
                </div>
            </>}
            {mode == "total_wait" && <>
                <h2 className="w-full text-center text-lg font-round">Waiting time</h2>
                <div className="w-full text-center text-2xl font-medium font-round text-blue">
                    {secondsToTime(score(mode, trip, shape, time))}
                </div>
            </>}
            {mode == "doors_opened" && <>
                <h2 className="w-full text-center text-lg font-round">Doors opened</h2>
                <div className="w-full text-center text-2xl font-medium font-round text-blue">
                    {score(mode, trip, shape, time)}
                </div>
            </>}
        </div>
    </Card>
}
function secondsToDelay(s: number) {
    if (s == 0) return <span className="text-green">On time</span>
    if (s < 0) return <span className="text-cyan">{s} min</span>
    if (s > 0) return <span className="text-yellow">{s} min</span>
}

function secondsToTime(s: number) {
    return `${s > 60 ? `${Math.floor(s / 60)} min` : ""} ${s % 60} s`
}