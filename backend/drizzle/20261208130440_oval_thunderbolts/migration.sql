ALTER TABLE "shapePoints" ADD COLUMN "receivedAt" timestamp with time zone NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "timestamp" SET DATA TYPE timestamp with time zone USING "timestamp"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shapePoints" ALTER COLUMN "timestamp" SET DATA TYPE timestamp with time zone USING "timestamp"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shapes" ALTER COLUMN "startTime" SET DATA TYPE timestamp with time zone USING "startTime"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shapes" ALTER COLUMN "endTime" SET DATA TYPE timestamp with time zone USING "endTime"::timestamp with time zone;