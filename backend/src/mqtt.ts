import * as mqtt from "mqtt"


const client = mqtt.connect("mqtt://mqtt.hsl.fi");

let msgCount = 0

client.on("connect", () => {
  client.subscribe("/hfp/v2/journey/ongoing/#", (err) => {
  });
});

client.on("message", (topic, message) => {
  msgCount++
  console.log(msgCount)
});