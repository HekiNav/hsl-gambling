"use client"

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
import { AnyClassicGameAction, AnyClassicGameState, APITripWithRoute, classic } from "@/app/actions/classic"
setWorkerUrl("/maplibre-gl-worker.js")

const fps = 60

export default function ClassicGamePage() {

    const params = useSearchParams()
    const session = useSession()
    if (!session.isLoggedIn) {
        redirect("/login/")
    }
    const { updateBalance } = useBalance()

    const game = categories.find(c => c.id == "classic")?.games.find(g => g.id == params.get("mode"))

    const [state, action, isPending] = useActionState<AnyClassicGameState, AnyClassicGameAction>(classic, { step: "start" })

    const [bet, setBet] = useState<boolean>(false)
    const [betAmount, setBetAmount] = useState<number | null>(100)
    const [raceTime, setRaceTime] = useState<number | null>(Date.now())
    const [raceSpeed, setRaceSpeed] = useState<number>(1)
    const [raceComplete, setRaceComplete] = useState<boolean>(false)

    const TRIP_TIME = 2 * 60_000
    const BET_LIMIT = 0.75

    useEffect(() => {
        if (state.step == "bet_placing") {
            setRaceComplete(false)
            setRaceTime(null)
        }
        if (state.step == "results") {
            updateBalance()
            setRaceTime(null)
        }
        if (state.step == "start" || state.step == "results") return

        updateBalance()
        setBet(false)
        const start = Math.max(dateStringtoEpoch(state.trip.shape?.startTime!), dateStringtoEpoch(state.event.timestamp) - TRIP_TIME)
        const end = dateStringtoEpoch(state.event.timestamp)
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
                <Button className="w-60 text-2xl!" loading={isPending} onClick={() => startTransition(() => action({ type: "start", mode: params.get("mode")! }))}>Start</Button>
            </section>
        </main>}
        {(state.step == "bet_placing" || state.step == "bet_placed") && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 md:px-4 md:px-12 px-4 md:pb-0 pb-16">
                <h1 className="text-blue text-4xl font-round font-medium">Place your bets</h1>
                <p className="font-round text-xl">{game?.winDesc}</p>
                <div className="flex md:flex-row flex-col justify-start gap-4 items-center flex-wrap">
                    <MapCard trip={state.trip} time={raceTime || 0} speed={raceSpeed}></MapCard>
                </div>
                {state.step == "bet_placing" && <div className="flex md:flex-row flex-col justify-start gap-4 items-center">
                    <Input disabled={isPending} type="number" id="bet_amount" value={betAmount || ""} onChange={(e) => setBetAmount(e.target.value ? Number(e.target.value) : null)}></Input>
                    <div className="w-full shrink flex flex-row gap-1 md:justify-start justify-center">
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => betAmount && betAmount % 10 == 0 && betAmount < 100 ? setBetAmount(betAmount + 10) : setBetAmount(10)}>10</Button>
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => betAmount && betAmount % 100 == 0 && betAmount < 1000 ? setBetAmount(betAmount + 100) : setBetAmount(100)}>100</Button>
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => betAmount && betAmount % 1000 == 0 && betAmount < 10000 ? setBetAmount(betAmount + 1000) : setBetAmount(1000)}>1000</Button>
                        <Button disabled={isPending} slim className="min-w-min!" onClick={() => setBetAmount(state.balance)}>All in</Button>
                    </div>
                </div>}
                <p className="text-error">{state?.error}</p>
                <Button loading={isPending} className="min-w-min!" onClick={() => {
                    if (!betAmount || bet === null || bet === undefined) return alert("Please select a trip and enter a valid amount")
                    startTransition(() => action({ type: "bet", betAmount: betAmount, betTarget: bet }))
                }}>Place bet</Button>
            </section>
        </main>}

        {state.step == "results" && <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
            <section className="flex flex-col gap-8 px-4 md:px-12 md:pb-0 pb-16">
                <h1 className="text-blue text-4xl font-round font-medium">Results</h1>
                <p className="font-round text-xl">
                    {state.winState && <>You bet correctly and won <span className="text-blue">{state.payout}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon></>}
                    {!state.winState && "Your bet lost. Better luck next time"}
                </p>
                <p className="text-error">{state?.error}</p>
                <div className="flex flex-col gap-4 md:flex-row flex-wrap md:justify-start justify-center items-center w-full">
                    <Button className="w-fit!" loading={isPending} onClick={() => startTransition(() => action({ type: "start", mode: state.mode }))}>Play Again</Button>
                    <Link href="/play/"><Button disabled={isPending} className="w-fit!">Change gamemode</Button></Link>
                </div>
            </section>
        </main>}
    </main>
}

function MapCard({ trip, time, speed }: { trip: APITripWithRoute, time: number, speed: number }) {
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
            }
        ]
    }

    return <Card header={`Route ${trip.route.shortName || trip.route.longName} ${filteredShape.length == 0 ? `(Departs in ${Math.round((shape[0].time * 1000 - time) / 60_000)} min)` : ""}`} className="grow h-full w-full md:max-w-[45%]!">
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
            <h2 className="w-full text-center text-lg font-round">Stopped</h2>
            <div className="w-full text-center text-2xl font-medium font-round text-blue">
                -
            </div>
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