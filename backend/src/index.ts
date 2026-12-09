import express from "express"
import "./mqtt.js"
import { db } from "./db.js"
import { sql } from "drizzle-orm"
import type { transportMode } from "./db/schema.js"

const app = express()
const port = Number(process.env.API_PORT)

app.listen(port, () => {
    console.log(`Listening on port ${port}`)
})

app.get("/ping", (req, res) => {
    res.json({
        data: {
            message: req.query.message || "pong"
        }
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
                return res.json({
                    error: {
                        status: 400,
                        message: "Failed to parse parameter sort. Valid format is <field>:<asc|desc>,..."
                    }
                })
            }
            query.orderBy = req.query.sort.toString().matchAll(/([^:,]+):(asc|desc)/g).map(e => ({ field: e[1]!, order: e[2] as "asc" | "desc" })).reduce<typeof query.orderBy>((p, c) => ({ ...p, [c.field]: c.order }), {})
        }
        res.json({
            data: {
                trips: await db.query.tripsTable.findMany(query)
            }
        })
    } catch (error) {
        res.json({
            status: 500,
            message: `Failed to get trips: ${error}`
        })
    }
})