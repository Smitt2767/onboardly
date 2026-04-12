ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-3.1-pro-preview' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-3-pro-preview' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-3-flash-preview' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-3.1-flash-lite-preview' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-2.5-pro' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-2.5-flash' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-2.5-flash-preview-09-2025' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-2.5-flash-lite' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-2.5-flash-lite-preview-09-2025' BEFORE 'gemini-2.0-flash';--> statement-breakpoint
ALTER TYPE "public"."generation_model" ADD VALUE 'gemini-2.0-flash-lite';--> statement-breakpoint
ALTER TABLE "department_provider_keys" ALTER COLUMN "provider" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."provider";--> statement-breakpoint
CREATE TYPE "public"."provider" AS ENUM('google');--> statement-breakpoint
ALTER TABLE "department_provider_keys" ALTER COLUMN "provider" SET DATA TYPE "public"."provider" USING "provider"::"public"."provider";--> statement-breakpoint
CREATE INDEX "cohorts_department_id_idx" ON "cohorts" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "department_members_user_id_idx" ON "department_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "department_members_department_id_idx" ON "department_members" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "department_members_cohort_id_idx" ON "department_members" USING btree ("cohort_id");--> statement-breakpoint
CREATE INDEX "invite_tokens_department_id_idx" ON "invite_tokens" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "announcements_department_cohort_idx" ON "announcements" USING btree ("department_id","cohort_id");--> statement-breakpoint
CREATE INDEX "notifications_user_id_is_read_idx" ON "notifications" USING btree ("user_id","is_read");--> statement-breakpoint
CREATE INDEX "intern_skill_progress_skill_id_idx" ON "intern_skill_progress" USING btree ("skill_id");--> statement-breakpoint
CREATE INDEX "departments_tl_id_idx" ON "departments" USING btree ("tl_id");--> statement-breakpoint
CREATE INDEX "document_chunks_document_id_idx" ON "document_chunks" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "document_chunks_department_id_idx" ON "document_chunks" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "document_chunks_embedding_hnsw_idx" ON "document_chunks" USING hnsw ("embedding" vector_cosine_ops);--> statement-breakpoint
CREATE INDEX "documents_department_id_idx" ON "documents" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "documents_status_idx" ON "documents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "lessons_intern_id_skill_id_idx" ON "lessons" USING btree ("intern_id","skill_id");--> statement-breakpoint
CREATE INDEX "lessons_department_id_idx" ON "lessons" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "quiz_attempts_intern_id_idx" ON "quiz_attempts" USING btree ("intern_id");--> statement-breakpoint
CREATE INDEX "quiz_attempts_quiz_id_idx" ON "quiz_attempts" USING btree ("quiz_id");--> statement-breakpoint
CREATE INDEX "quizzes_intern_id_skill_id_idx" ON "quizzes" USING btree ("intern_id","skill_id");--> statement-breakpoint
CREATE INDEX "task_submissions_intern_id_skill_id_idx" ON "task_submissions" USING btree ("intern_id","skill_id");--> statement-breakpoint
CREATE INDEX "task_submissions_status_idx" ON "task_submissions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "personal_notes_intern_id_idx" ON "personal_notes" USING btree ("intern_id");--> statement-breakpoint
CREATE INDEX "skill_flags_intern_id_idx" ON "skill_flags" USING btree ("intern_id");--> statement-breakpoint
CREATE INDEX "skill_flags_skill_id_idx" ON "skill_flags" USING btree ("skill_id");--> statement-breakpoint
CREATE INDEX "tutor_messages_intern_department_idx" ON "tutor_messages" USING btree ("intern_id","department_id");--> statement-breakpoint
CREATE INDEX "intern_scores_department_cohort_idx" ON "intern_scores" USING btree ("department_id","cohort_id");--> statement-breakpoint
CREATE INDEX "skill_categories_department_id_idx" ON "skill_categories" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "skill_chunks_skill_id_idx" ON "skill_chunks" USING btree ("skill_id");--> statement-breakpoint
CREATE INDEX "skill_chunks_department_id_idx" ON "skill_chunks" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "skill_chunks_embedding_hnsw_idx" ON "skill_chunks" USING hnsw ("embedding" vector_cosine_ops);--> statement-breakpoint
CREATE INDEX "skills_department_id_idx" ON "skills" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "skills_category_id_idx" ON "skills" USING btree ("category_id");