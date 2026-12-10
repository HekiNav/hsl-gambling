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

### 1. /ping
**?message=\<string\>**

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

### 2. /trips 
**?transportMode=<transport_mode>**
**&hasShape**
**&beforeNow**
**&withShape**
**&withEvents**
**&sort=\<sort_order\>**
**&limit=\<number\>**
**&offset=\<number\>**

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

### 2. /trips/\<trip_id\>
**?withShape**
**&withEvents**

*Query trip by id*
#### Params
- **trip_id**: Valid trip_id

#### Data return type
```json
{
  "data": {
    "trip": {
        ...
        See last example
    }
  }
}
```

### 2. /trips/\<date\>/\<filter\>
**?withShape**
**&withEvents**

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
        ...
        See /trips return type
    ]
  }
}
```