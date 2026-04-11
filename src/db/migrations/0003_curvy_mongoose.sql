CREATE TYPE "public"."embedding_model" AS ENUM('text-embedding-004');--> statement-breakpoint
CREATE TYPE "public"."generation_model" AS ENUM('gemini-2.0-flash');--> statement-breakpoint
ALTER TABLE "departments" ALTER COLUMN "generation_model" SET DEFAULT 'gemini-2.0-flash'::"public"."generation_model";--> statement-breakpoint
ALTER TABLE "departments" ALTER COLUMN "generation_model" SET DATA TYPE "public"."generation_model" USING "generation_model"::"public"."generation_model";--> statement-breakpoint
ALTER TABLE "departments" ALTER COLUMN "embedding_model" SET DEFAULT 'text-embedding-004'::"public"."embedding_model";--> statement-breakpoint
ALTER TABLE "departments" ALTER COLUMN "embedding_model" SET DATA TYPE "public"."embedding_model" USING "embedding_model"::"public"."embedding_model";