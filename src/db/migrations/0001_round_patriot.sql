CREATE TYPE "public"."skill_embed_status" AS ENUM('pending', 'processing', 'ready', 'failed');--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "embed_status" "skill_embed_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "embed_step" text;