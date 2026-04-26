ALTER TABLE "announcement_views" ALTER COLUMN "viewed_at" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "announcement_views" ALTER COLUMN "viewed_at" DROP DEFAULT;
