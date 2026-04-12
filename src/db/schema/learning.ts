import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'
import { skills } from './skills'
import { users } from './users'

export const lessons = pgTable(
  'lessons',
  {
    id,
    skillId: uuid()
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    content: jsonb().notNull(),
    version: integer().notNull().default(1),
    isRegenerate: boolean().notNull().default(false),
    regenerateNote: text(),
    archivedAt: timestamp({ withTimezone: true }),
    generatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [
    index('lessons_intern_id_skill_id_idx').on(t.internId, t.skillId),
    index('lessons_department_id_idx').on(t.departmentId),
  ],
)

export const quizzes = pgTable(
  'quizzes',
  {
    id,
    skillId: uuid()
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    questions: jsonb().notNull(),
    isRetry: boolean().notNull().default(false),
    previousQuizId: uuid(),
    weakAreas: text().array(),
    generatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [index('quizzes_intern_id_skill_id_idx').on(t.internId, t.skillId)],
)

export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skillId: uuid()
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    quizId: uuid()
      .notNull()
      .references(() => quizzes.id, { onDelete: 'cascade' }),
    answers: integer().array().notNull(),
    score: integer().notNull(),
    percentage: integer().notNull(),
    passed: boolean().notNull(),
    attemptNumber: integer().notNull(),
    weakAreas: text().array(),
    completedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [
    index('quiz_attempts_intern_id_idx').on(t.internId),
    index('quiz_attempts_quiz_id_idx').on(t.quizId),
  ],
)

export const taskSubmissions = pgTable(
  'task_submissions',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skillId: uuid()
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    submissionType: varchar({ length: 20 }).notNull(),
    writtenContent: text().notNull(),
    externalLink: text(),
    repoLink: text(),
    linkType: varchar({ length: 20 }),
    attemptNumber: integer().notNull().default(1),
    status: varchar({ length: 30 }).notNull().default('pending_review'),
    tlFeedback: text(),
    reviewedBy: uuid().references(() => users.id),
    reviewedAt: timestamp({ withTimezone: true }),
    submittedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [
    index('task_submissions_intern_id_skill_id_idx').on(t.internId, t.skillId),
    index('task_submissions_status_idx').on(t.status),
  ],
)
