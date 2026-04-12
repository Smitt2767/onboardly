import { COHORT_STATUSES } from '@/lib/constants/enums'
import { index, integer, pgEnum, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'
import { users } from './users'

export const cohortStatusEnum = pgEnum('cohort_status', COHORT_STATUSES)

export const cohorts = pgTable(
  'cohorts',
  {
    id,
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    name: varchar({ length: 100 }).notNull(),
    startDate: timestamp({ withTimezone: true }),
    status: cohortStatusEnum().notNull().default('active'),
    ...timestamps,
  },
  (t) => [index('cohorts_department_id_idx').on(t.departmentId)],
)

export const departmentMembers = pgTable(
  'department_members',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    cohortId: uuid()
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    joinedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [
    index('department_members_user_id_idx').on(t.userId),
    index('department_members_department_id_idx').on(t.departmentId),
    index('department_members_cohort_id_idx').on(t.cohortId),
  ],
)

export const inviteTokens = pgTable(
  'invite_tokens',
  {
    id,
    token: varchar({ length: 64 }).notNull().unique(),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    cohortId: uuid()
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    role: varchar({ length: 20 }).notNull().default('intern'),
    maxUses: integer().notNull().default(10),
    usesCount: integer().notNull().default(0),
    expiresAt: timestamp({ withTimezone: true }),
    createdBy: uuid()
      .notNull()
      .references(() => users.id),
    ...timestamps,
  },
  (t) => [index('invite_tokens_department_id_idx').on(t.departmentId)],
)
