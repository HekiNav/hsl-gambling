ALTER TABLE "events" ADD COLUMN "stopId" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "trafficLightAcknowledged" boolean;--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "eventType" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "EventType";--> statement-breakpoint
CREATE TYPE "EventType" AS ENUM('ars', 'pas', 'wait', 'doo', 'tla', 'da', 'dout', 'ba', 'bout', 'vja', 'vjout');--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "eventType" SET DATA TYPE "EventType" USING "eventType"::"EventType";