ALTER TABLE "events" ADD COLUMN "id" uuid DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "shapePoints" ADD COLUMN "id" uuid DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "events" DROP CONSTRAINT "events_pkey";--> statement-breakpoint
ALTER TABLE "events" ADD PRIMARY KEY ("id");--> statement-breakpoint
ALTER TABLE "shapePoints" DROP CONSTRAINT "shapePoints_pkey";--> statement-breakpoint
ALTER TABLE "shapePoints" ADD PRIMARY KEY ("id");--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "tripId" DROP NOT NULL;