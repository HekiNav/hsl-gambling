ALTER TABLE "events" ALTER COLUMN "delay" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "events" ALTER COLUMN "delay" DROP NOT NULL;