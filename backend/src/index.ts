import express from "express"
import "./mqtt.js"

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