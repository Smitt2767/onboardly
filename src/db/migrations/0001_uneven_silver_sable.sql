CREATE TYPE "public"."role" AS ENUM('admin', 'team_lead', 'intern');--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "image" TO "avatar_url";--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" "role" DEFAULT 'intern' NOT NULL;