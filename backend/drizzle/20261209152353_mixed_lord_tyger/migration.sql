CREATE TYPE "EventType" AS ENUM('ars', 'pas', 'wait', 'doo', 'tla', 'da', 'dout', 'ba', 'bout', 'vja', 'vjout');--> statement-breakpoint
CREATE TYPE "TransportMode" AS ENUM('bus', 'tram', 'train', 'ferry', 'metro', 'ubus');--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"tripId" text,
	"eventType" "EventType" NOT NULL,
	"stopId" text,
	"trafficLightAcknowledged" boolean,
	"timestamp" timestamp with time zone NOT NULL,
	"lat" float,
	"lng" float
);
--> statement-breakpoint
CREATE TABLE "shapePoints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"tripId" text NOT NULL,
	"timestamp" timestamp with time zone NOT NULL,
	"receivedAt" timestamp with time zone NOT NULL,
	"lat" float NOT NULL,
	"lng" float NOT NULL,
	"speed" real DEFAULT -1 NOT NULL,
	"heading" int2 DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shapes" (
	"tripId" text PRIMARY KEY,
	"maxSpeed" real NOT NULL,
	"startTime" timestamp with time zone NOT NULL,
	"endTime" timestamp with time zone NOT NULL,
	"data" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"tripId" text PRIMARY KEY,
	"startTime" time with time zone NOT NULL,
	"operatingDay" date NOT NULL,
	"routeId" text,
	"operator" integer NOT NULL,
	"vehicleId" integer NOT NULL,
	"transportMode" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_tripId_trips_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("tripId");--> statement-breakpoint
ALTER TABLE "shapePoints" ADD CONSTRAINT "shapePoints_tripId_trips_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("tripId");--> statement-breakpoint
ALTER TABLE "shapes" ADD CONSTRAINT "shapes_tripId_trips_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("tripId");