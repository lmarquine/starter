ALTER TABLE "session" ADD COLUMN "second_factor" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" text DEFAULT 'user';