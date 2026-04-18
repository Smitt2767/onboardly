ALTER TABLE "skills" ALTER COLUMN "completion_type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."completion_type";--> statement-breakpoint
CREATE TYPE "public"."completion_type" AS ENUM('quiz', 'code', 'written', 'self_mark');--> statement-breakpoint
ALTER TABLE "skills" ALTER COLUMN "completion_type" SET DATA TYPE "public"."completion_type" USING "completion_type"::"public"."completion_type";--> statement-breakpoint
ALTER TABLE "lessons" ALTER COLUMN "content" SET DATA TYPE text;