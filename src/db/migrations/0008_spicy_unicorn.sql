CREATE TABLE "skill_tree_generation_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"department_id" uuid NOT NULL,
	"status" "job_status" DEFAULT 'pending' NOT NULL,
	"step" text,
	"progress" integer DEFAULT 0 NOT NULL,
	"prompt" text NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "announcement_views" ALTER COLUMN "viewed_at" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "announcement_views" ALTER COLUMN "viewed_at" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "skill_tree_generation_jobs" ADD CONSTRAINT "skill_tree_generation_jobs_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE cascade ON UPDATE no action;