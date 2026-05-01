import { JOB_STATUSES, LESSON_STATUSES, SKILL_PROGRESS_STATUSES } from '@/lib/constants/enums'
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { cohorts } from './cohorts'
import { departments } from './departments'
import { skills } from './skills'
import { users } from './users'

export const jobStatusEnum = pgEnum('job_status', JOB_STATUSES)
export const skillProgressStatusEnum = pgEnum('skill_progress_status', SKILL_PROGRESS_STATUSES)
export const lessonStatusEnum = pgEnum('lesson_status', LESSON_STATUSES)

export const curriculumJobs = pgTable(
  'curriculum_jobs',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    cohortId: uuid()
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    status: jobStatusEnum().notNull().default('pending'),
    step: text(),
    progress: integer().notNull().default(0),
    errorMessage: text(),
    ...timestamps,
  },
  (t) => [unique().on(t.internId, t.cohortId)],
)

export const curriculums = pgTable(
  'curriculums',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    cohortId: uuid()
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    outline: jsonb().notNull(),
    skillTreeSnapshot: jsonb().notNull(),
    generatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [unique().on(t.internId, t.cohortId)],
)

export const skillTreeGenerationJobs = pgTable('skill_tree_generation_jobs', {
  id,
  departmentId: uuid()
    .notNull()
    .references(() => departments.id, { onDelete: 'cascade' }),
  status: jobStatusEnum().notNull().default('pending'),
  step: text(),
  progress: integer().notNull().default(0),
  prompt: text().notNull(),
  errorMessage: text(),
  ...timestamps,
})

export const internSkillProgress = pgTable(
  'intern_skill_progress',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skillId: uuid()
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    weekNumber: integer().notNull(),
    status: skillProgressStatusEnum().notNull().default('not_started'),
    lessonStatus: lessonStatusEnum().notNull().default('not_generated'),
    lessonProgress: integer().notNull().default(0),
    quizStatus: lessonStatusEnum(),
    quizProgress: integer().notNull().default(0),
    lessonReadAt: timestamp({ withTimezone: true }),
    startedAt: timestamp({ withTimezone: true }),
    completedAt: timestamp({ withTimezone: true }),
    score: integer(),
    isStuck: boolean().notNull().default(false),
    overriddenBy: uuid().references(() => users.id),
    overrideReason: text(),
    timeSpentMinutes: integer().notNull().default(0),
    ...timestamps,
  },
  (t) => [
    unique().on(t.internId, t.skillId),
    index('intern_skill_progress_skill_id_idx').on(t.skillId),
  ],
)
