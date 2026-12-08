CREATE TYPE "EventType" AS ENUM('ars', 'pas', 'wait', 'doo', 'tla', 'da', 'dout', 'ba', 'bout', 'vja', 'vjout');--> statement-breakpoint
CREATE TABLE "events" (
	"tripId" text,
	"eventType" "EventType" NOT NULL,
	"stopId" text,
	"trafficLightAcknowledged" boolean,
	"timestamp" timestamp with time zone,
	"lat" float,
	"lng" float,
	CONSTRAINT "events_pkey" PRIMARY KEY("tripId","timestamp")
);
--> statement-breakpoint
CREATE TABLE "shapePoints" (
	"tripId" text,
	"timestamp" timestamp with time zone,
	"receivedAt" timestamp with time zone NOT NULL,
	"lat" float NOT NULL,
	"lng" float NOT NULL,
	"speed" real NOT NULL,
	"heading" int2 NOT NULL,
	CONSTRAINT "shapePoints_pkey" PRIMARY KEY("tripId","timestamp")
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
	"startTime" time NOT NULL,
	"operatingDay" date NOT NULL,
	"routeId" text,
	"operator" integer NOT NULL,
	"vehicleId" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_tripId_trips_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("tripId");--> statement-breakpoint
ALTER TABLE "shapePoints" ADD CONSTRAINT "shapePoints_tripId_trips_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("tripId");--> statement-breakpoint
ALTER TABLE "shapes" ADD CONSTRAINT "shapes_tripId_trips_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("tripId");