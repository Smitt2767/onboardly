-- Update any existing rows using 'demo' before removing the enum value
UPDATE "skills" SET "completion_type" = 'self_mark' WHERE "completion_type" = 'demo';--> statement-breakpoint

-- Recreate enum without 'demo'
CREATE TYPE "public"."completion_type_new" AS ENUM('quiz', 'code', 'written', 'self_mark');--> statement-breakpoint

-- Migrate column to text so we can swap enum types
ALTER TABLE "skills" ALTER COLUMN "completion_type" TYPE text;--> statement-breakpoint

-- Drop old enum
DROP TYPE "public"."completion_type";--> statement-breakpoint

-- Rename new enum into place
ALTER TYPE "public"."completion_type_new" RENAME TO "completion_type";--> statement-breakpoint

-- Re-apply the enum type to the column
ALTER TABLE "skills" ALTER COLUMN "completion_type" TYPE "public"."completion_type" USING "completion_type"::"public"."completion_type";
