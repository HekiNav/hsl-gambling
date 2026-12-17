# API Docs

## Data format
1. Data should always be JSON
2. Error format is
```json
{
    "error": {
        "status": 500,
        "message": "Internal server error: something went wrong"
    }
}
```
3. Data format is
```json
{
    "data": {
        "<key>": [...] | {...}
    }
}
```

## Endpoints

### 1. /ping?message=\<string\>

*Check if API is working*

#### Params
- message: any string, forwarded back

#### Data return type
```json
{
    "data": {
        "message": <string>
    }
}
```

### 2. /trips?transportMode=<transport_mode> &hasShape &beforeNow &withShape &withEvents &sort=\<sort_order\> &limit=\<number\> &offset=\<number\>**

*Query trips in bulk*

#### Params
- transportMode: One of: "bus", "tram", "train", "ferry", "metro", "ubus"
- sort: Comma separated array of sorting rules
    - rule syntax: \<field\>:\<"asc"|"desc"\>
    - field is a field of a trip, for example startTime, vehicleId

#### Data return type
```json
{
  "data": {
    "trips": [
      {
        "tripId": <string>,
        "startTime": <string>,
        "operatingDay": <string>,
        "routeId": <string?>,
        "operator": <number>,
        "vehicleId": <number>,
        "transportMode": <transport_mode>,
        "events": [
          {
            "id": <string>,
            "tripId": <string>,
            "eventType": <string>,
            "stopId": <string?>,
            "trafficLightAcknowledged": <boolean?>,
            "timestamp": <string>,
            "lat": <number?>,
            "lng": <number?>
          },
          ...
        ],
        "shape": {
          "tripId": <string>,
          "maxSpeed": <number>,
          "startTime": <number>,
          "endTime": <number>,
          "data": <string>
        }
      },
      ...
    ]
  }
}
```

### 3. /trips/\<trip_id\>?withShape &withEvents

*Query trip by id*
#### Params
- **trip_id**: Valid trip_id

#### Data return type
```json
{
  "data": {
    "trip": {
        ... //See last example
    }
  }
}
```

### 4. /trips/\<date\>/\<filter\>?withShape &withEvents

*Query trips by date*
#### Params
- **date**: Valid date, YYYY-MM-DD
- **filter**: Comma separated array of transport mode, departure time MM:HH, operator number or route id
    - Examples: 12,bus   train,11:40   tram,11:33,1005,40

#### Data return type
```json
{
  "data": {
    "trips": [
        ... //See /trips return type
    ]
  }
}
```

### 5. /racetrip/?count=\<number\> &maxLengthDiff=\<number\> &maxSeparation=\<number\> &transportModes=\<transportMode[]\>

*Get a pair (or more) of similar trips to race*
#### Params
- **count**: How many trips to return. Min 2, Max 5.
- **maxLengthDiff**: Time in minutes of the maximum possible trip time offset, default 15 minutes
- **maxSeparation**: Time in minutes of the maximum possible trip length difference, default 120 minutes
- **transportModes**: Comma separated array of allowed transport modes

#### Data return type
```json
{
  "data": {
    "trips": [
        {
          "trip": ..., //See /trips return type,
          "shape": ..., //See /trips return type (trip.shape),
          "duration": <number>,,
        }
    ]
  }
}
```

### 5. /stop/

*Get a stop where a trip may stop*
#### Params
- No params

#### Data return type
```json
{
  "data": {
    "event": ..., //See /trips return type
    "trip": ..., //See /trips return type,
  }
}
```