import express from "express"
import "./mqtt.js"
import { db } from "./db.js"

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
            limit: 1000,
            where: {},
            with: {},
        }
        if (req.query.withEvents !== undefined) query.with!.events = true
        if (req.query.withShape !== undefined) query.with!.shape = true
        if (req.query.sort !== undefined) {
            if (!/^[a-zA-Z0-9_]+:(?:asc|desc)(?:,[a-zA-Z0-9_]+:(?:asc|desc))*$/.test(req.query.sort.toString())) {
                return res.json({
                    error: {
                        status: 400,
                        message: "Failed to parse parameter sort. Valid format is <field>:<asc|desc>,..."
                    }
                })
            }
            query.orderBy = req.query.sort.toString().matchAll(/([^:,]+):(asc|desc)/g).map(e => ({field: e[1]!, order: e[2] as "asc" | "desc"})).reduce<typeof query.orderBy>((p,c) => ({...p, [c.field]: c.order}), {})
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