export const ROLES = ['admin', 'team_lead', 'intern'] as const
export type Role = (typeof ROLES)[number]

export const DEPARTMENT_TYPES = [
  'engineering',
  'design',
  'marketing',
  'sales',
  'hr',
  'finance',
  'product',
  'other',
] as const
export type DepartmentType = (typeof DEPARTMENT_TYPES)[number]

export const PROVIDERS = ['google'] as const
export type Provider = (typeof PROVIDERS)[number]

export const KEY_STATUSES = ['pending', 'active', 'invalid', 'quota_exceeded'] as const
export type KeyStatus = (typeof KEY_STATUSES)[number]

export const GENERATION_MODELS = [
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'claude-sonnet-4-6',
  'claude-opus-4-6',
  'claude-haiku-4-5',
] as const

export type GenerationModel = (typeof GENERATION_MODELS)[number]

export const EMBEDDING_MODELS = ['text-embedding-004'] as const
export type EmbeddingModel = (typeof EMBEDDING_MODELS)[number]

export const MODEL_PROVIDER_MAP: Record<
  GenerationModel | EmbeddingModel,
  Provider[]
> = {
  'gemini-2.0-flash': ['google'],
  'gemini-1.5-flash': ['google'],
  'gemini-1.5-pro': ['google'],
  'claude-sonnet-4-6': [],
  'claude-opus-4-6': [],
  'claude-haiku-4-5': [],
  'text-embedding-004': ['google'],
}

export const COHORT_STATUSES = ['active', 'archived'] as const
export type CohortStatus = (typeof COHORT_STATUSES)[number]

export const DOCUMENT_STATUSES = ['pending', 'processing', 'ready', 'failed'] as const
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number]

export const COMPLETION_TYPES = ['quiz', 'code', 'written', 'demo', 'self_mark'] as const
export type CompletionType = (typeof COMPLETION_TYPES)[number]

export const JOB_STATUSES = ['pending', 'processing', 'complete', 'failed'] as const
export type JobStatus = (typeof JOB_STATUSES)[number]

export const SKILL_PROGRESS_STATUSES = [
  'not_started',
  'lesson_not_generated',
  'lesson_generating',
  'lesson_ready',
  'in_progress',
  'pending_review',
  'completed',
  'stuck',
  'overridden',
] as const
export type SkillProgressStatus = (typeof SKILL_PROGRESS_STATUSES)[number]

export const LESSON_STATUSES = ['not_generated', 'generating', 'ready', 'failed'] as const
export type LessonStatus = (typeof LESSON_STATUSES)[number]
