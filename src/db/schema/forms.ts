import { jsonb, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { cohorts } from './cohorts'
import { departments } from './departments'
import { users } from './users'

export const intakeFormSchemas = pgTable('intake_form_schemas', {
  id,
  departmentId: uuid()
    .notNull()
    .unique()
    .references(() => departments.id, { onDelete: 'cascade' }),
  fields: jsonb().notNull(),
  ...timestamps,
})

export const internProfiles = pgTable(
  'intern_profiles',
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
    schemaId: uuid()
      .notNull()
      .references(() => intakeFormSchemas.id),
    answers: jsonb().notNull(),
    timezone: text().notNull().default('Asia/Kolkata'),
    ...timestamps,
  },
  (t) => [unique().on(t.userId, t.cohortId)],
)
