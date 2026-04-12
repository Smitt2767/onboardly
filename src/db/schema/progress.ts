import { date, index, integer, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { cohorts } from './cohorts'
import { departments } from './departments'
import { users } from './users'

export const internScores = pgTable(
  'intern_scores',
  {
    id,
    internId: uuid()
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    cohortId: uuid()
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    totalPoints: integer().notNull().default(0),
    quizPoints: integer().notNull().default(0),
    taskPoints: integer().notNull().default(0),
    ...timestamps,
  },
  (t) => [index('intern_scores_department_cohort_idx').on(t.departmentId, t.cohortId)],
)

export const weekSummaries = pgTable(
  'week_summaries',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    weekNumber: integer().notNull(),
    headline: text().notNull(),
    summary: text().notNull(),
    strongestSkill: text().notNull(),
    weekAheadPreview: text().notNull(),
    pointsEarnedThisWeek: integer().notNull().default(0),
    generatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [unique().on(t.internId, t.weekNumber)],
)

export const dailyCheckIns = pgTable(
  'daily_check_ins',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    date: date().notNull(),
    mood: text(),
    blocker: text(),
    consecutiveSkips: integer().notNull().default(0),
    ...timestamps,
  },
  (t) => [unique().on(t.internId, t.date)],
)
