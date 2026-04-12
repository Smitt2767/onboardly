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

export const GoogleModels = []

export const GENERATION_MODELS = [
  'gemini-3.1-pro-preview',
  'gemini-3-pro-preview',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-pro',
  'gemini-2.5-flash',
  'gemini-2.5-flash-preview-09-2025',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash-lite-preview-09-2025',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
] as const

export type GenerationModel = (typeof GENERATION_MODELS)[number]

export const EMBEDDING_MODELS = ['gemini-embedding-001'] as const
export type EmbeddingModel = (typeof EMBEDDING_MODELS)[number]

export const MODEL_PROVIDER_MAP: Record<GenerationModel | EmbeddingModel, Provider[]> = {
  'gemini-3.1-pro-preview': ['google'],
  'gemini-3-pro-preview': ['google'],
  'gemini-3-flash-preview': ['google'],
  'gemini-3.1-flash-lite-preview': ['google'],
  'gemini-2.5-pro': ['google'],
  'gemini-2.5-flash': ['google'],
  'gemini-2.5-flash-preview-09-2025': ['google'],
  'gemini-2.5-flash-lite': ['google'],
  'gemini-2.5-flash-lite-preview-09-2025': ['google'],
  'gemini-2.0-flash': ['google'],
  'gemini-2.0-flash-lite': ['google'],
  'gemini-embedding-001': ['google'],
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

export const SKILL_EMBED_STATUSES = ['pending', 'processing', 'ready', 'failed'] as const
export type SkillEmbedStatus = (typeof SKILL_EMBED_STATUSES)[number]
