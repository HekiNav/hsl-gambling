import express from "express"
import "./mqtt.js"
import { db } from "./db.js"
import { and, between, eq, inArray, ne, SQL, sql } from "drizzle-orm"
import { shapesTable, transportMode, tripsTable, type Shape } from "./db/schema.js"
import { alias } from "drizzle-orm/pg-core"
import * as fs from "fs/promises"
import { Marked } from "marked"
import { markedHighlight } from "marked-highlight"
import hljs from 'highlight.js';
import { compactShape } from "./mqtt.js"

const marked = new Marked(
    markedHighlight({
        highlight(code, lang, info) {
            const language = hljs.getLanguage(lang) ? lang : 'plaintext';
            return hljs.highlight(code, { language }).value;
        }
    })
)

const app = express()
const port = Number(process.env.API_PORT)

app.listen(port, () => {
    console.log(`Listening on port ${port}`)
})

app.get("/", async (req, res) => {
    const markdown = await fs.readFile("./API.md")
    const parsed = await marked.parse(markdown.toString())
    res.type("text/html").send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API docs</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.13.0/styles/atom-one-dark.min.css">
</head>
<body>
    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
            background-color: #111;
            --primary: rgb(15, 127, 15);
            color: #eee;
            padding: 4em;
        }
        main {
            background-color: #333;
            max-width: 80%;
            width: 200em;
            padding: 2em;
        }
        h1 {
            color: var(--primary);
        }
        a {
            color: var(--primary);
        }
        pre {
            overflow-x: scroll;
            width: 100%;
            background-color: #222;
            padding: 1em;
            width: min-content;
        }
    </style>
    <main>
    ${parsed}
    </main>
</body>
</html>  
`)
})

app.get("/ping", (req, res) => {
    res.json({
        data: {
            message: req.query.message || "pong"
        },
        success: true
    })
})

app.get("/trips", async (req, res) => {
    try {
        const query: Parameters<typeof db.query.tripsTable.findMany>[0] = {
            limit: 100,
            where: {},
            with: {},
        }
        if (req.query.limit !== undefined) query.limit = Math.min(Math.max(Number(req.query.limit), 1), 1000)
        if (req.query.offset !== undefined) query.offset = Math.min(Math.max(Number(req.query.offset), 1), 1000)
        if (req.query.withEvents !== undefined) query.with!.events = true
        if (req.query.withShape !== undefined) query.with!.shape = true
        if (req.query.hasShape !== undefined) query.where = { ...(query.where as object), shape: true }
        if (req.query.beforeNow !== undefined) query.where = {
            ...(query.where as object),
            shape: {
                startTime: { lt: new Date() },
                RAW: (t) => sql`${t.endTime} - ${t.startTime} > interval '30 minutes'`
            },
            startTime: { lt: new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(11, 16) }
        }
        if (req.query.transportMode !== undefined) query.where = { ...(query.where as object), transportMode: req.query.transportMode.toString() as typeof transportMode.enumValues[number] }
        if (req.query.sort !== undefined) {
            if (!/^[a-zA-Z0-9_]+:(?:asc|desc)(?:,[a-zA-Z0-9_]+:(?:asc|desc))*$/.test(req.query.sort.toString())) {
                return res.status(400).json({
                    error: {
                        status: 400,
                        message: "Failed to parse parameter sort. Valid format is <field>:<asc|desc>,..."
                    },
                    success: false
                })
            }
            query.orderBy = req.query.sort.toString().matchAll(/([^:,]+):(asc|desc)/g).map(e => ({ field: e[1]!, order: e[2] as "asc" | "desc" })).reduce<typeof query.orderBy>((p, c) => ({ ...p, [c.field]: c.order }), {})
        }
        res.json({
            data: {
                trips: await db.query.tripsTable.findMany(query)
            },
            success: true
        })
    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: `Failed to get trips: ${error}`
            },
            success: false
        })
    }
})

app.get(/\/trips\/[\w]+\/\d{1}\/\d{4}-\d{2}-\d{2}\/\d{2}:\d{2}$/, async (req, res) => {
    try {
        const query: Parameters<typeof db.query.tripsTable.findFirst>[0] = {
            where: { tripId: req.path.slice(7) },
            with: {},
        }
        if (req.query.withEvents !== undefined) query.with!.events = true
        if (req.query.withShape !== undefined) query.with!.shape = true
        res.json({
            data: {
                trip: await db.query.tripsTable.findFirst(query)
            },
            success: true
        })
    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: `Failed to get trips: ${error}`
            },
            success: false
        })
    }
})

app.get("/trips/:oday/:ref", async (req, res) => {
    try {
        const filters = req.params.ref.split(",").map(r => transportMode.enumValues.some(v => v === r) ? { transportMode: r as typeof transportMode.enumValues[number] } : /^\d{2}:\d{2}$/.test(r) ? { startTime: r } : /^\d{1,2}$/.test(r) ? { operator: Number(r) } : { routeId: r })
        const withQuery: NonNullable<Parameters<typeof db.query.tripsTable.findFirst>[0]>["with"] = {}

        if (req.query.withEvents !== undefined) withQuery.events = true
        if (req.query.withShape !== undefined) withQuery.shape = true
        res.json({
            data: {
                trips: await db.query.tripsTable.findMany({
                    where: {
                        AND: [{
                            operatingDay: { eq: new Date(req.params.oday) },
                        }, {
                            AND: filters
                        }]
                    },
                    with: withQuery
                })
            },
            success: true
        })
    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: `Failed to get trips: ${error}`
            },
            success: false
        })
    }
})

app.get("/racepair", async (req, res) => {

    const count = Number(req.query.count || "2")
    const maxLengthDiff = Number(req.query.maxLengthDiff || "30")
    const maxSeparation = Number(req.query.maxSeparation || "60")
    const transportModes = req.query.transportModes?.toString().split(",")

    if (typeof count != "number" || Number.isNaN(count) || count < 2 || count > 5) return res.status(400).json({
        error: {
            status: 400,
            message: `Invalid count. Expected number between 2 and 5`
        },
        success: false
    })

    if (typeof maxSeparation != "number" || Number.isNaN(maxSeparation)) return res.status(400).json({
        error: {
            status: 400,
            message: `Invalid maxSeparation. Expected number in minutes`
        },
        success: false
    })

    if (typeof maxLengthDiff != "number" || Number.isNaN(maxLengthDiff)) return res.status(400).json({
        error: {
            status: 400,
            message: `Invalid maxLengthDiff. Expected number in minutes`
        },
        success: false
    })

    const trips1 = alias(tripsTable, "trips1")
    const trips2 = alias(tripsTable, "trips2")
    const shapes1 = alias(shapesTable, "shapes1")
    const shapes2 = alias(shapesTable, "shapes2")

    const MINUTE = 60 * 1000

    const now = new Date()
    const since = new Date(now.getTime() - 24 * 60 * MINUTE)

    function duration(t: typeof shapes1 | typeof shapes2) {
        return sql`extract(epoch from (${t.endTime} - ${t.startTime}))`
    }
    try {
        for (let i = 0; i < 10; i++) {
            i++
            const [first] = await db
                .select({
                    trip: trips1,
                    shape: shapes1,
                    duration: duration(shapes1) as SQL<number>
                })
                .from(shapes1)
                .innerJoin(trips1, eq(trips1.tripId, shapes1.tripId))
                .where(
                    and(
                        inArray(trips1.transportMode, transportModes?.length ? transportModes as "bus"[] : transportMode.enumValues),
                        between(shapes1.endTime, since, now)
                    )
                ).orderBy(sql`random()`)
                .limit(1)
            if (!first) break
            const firstEnd = first.shape.endTime.getTime()
            const rest = await db
                .select({
                    trip: trips2,
                    shape: shapes2,
                    duration: duration(shapes2) as SQL<number>
                })
                .from(shapes2)
                .innerJoin(trips2, eq(trips2.tripId, shapes2.tripId))
                .where(and(
                    eq(trips2.transportMode, first.trip.transportMode),
                    between(shapes2.startTime, new Date(firstEnd - maxSeparation * MINUTE), new Date(firstEnd + maxSeparation * MINUTE)),
                    ne(trips2.tripId, first.trip.tripId),
                    sql`${duration(shapes2)} between ${first.duration - maxLengthDiff * 60} and ${first.duration + maxLengthDiff * 60}`
                ))
                .orderBy(sql`random()`)
                .limit(count - 1)
            if (rest.length) return res.json({
                data: {
                    trips: [
                        first,
                        ...rest
                    ]
                },
                success: true
            })
        }
        res.status(500).json({
            error: {
                status: 500,
                message: `Failed to get find race pair`
            },
            success: false
        })

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: `Failed to get race pair: ${error}`
            },
            success: false
        })
    }
})

app.get("/stop", async (req, res) => {
    try {
        const event = await db.query.eventsTable.findFirst({
            where: {
                OR: [
                    { eventType: "ars" },
                    { eventType: "pas" }
                ],
                trip: {
                    transportMode: "bus"
                }
            },
            orderBy: {
                timestamp: "desc"
            },
            with: {
                trip: {
                    with: {
                        shapePoints: true,
                        shape: true
                    }
                }
            }
        })
        if (!event || !event.trip) return res.status(500).json({
            success: false,
            error: {
                status: 500,
                message: "Failed to get stop"
            }
        })
        const {trip, ...restOfEvent} = event
        const {shape, shapePoints, ...restOfTrip} = trip
        res.json({
            success: true,
            data: {
                event: restOfEvent,
                trip: { 
                    ...restOfTrip,
                    shape: compactShape(shape || undefined, shapePoints || [], trip.tripId)
                }
            }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            error: {
                status: 500,
                message: `Failed to get stop: ${error}`
            }
        })
    }
})