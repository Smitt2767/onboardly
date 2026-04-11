import { pgEnum, pgTable, text, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { users } from './users'

export const departmentTypeEnum = pgEnum('department_type', [
  'engineering',
  'design',
  'marketing',
  'sales',
  'hr',
  'finance',
  'product',
  'other',
])

export const providerEnum = pgEnum('provider', ['google', 'anthropic'])

export const keyStatusEnum = pgEnum('key_status', [
  'pending',
  'active',
  'invalid',
  'quota_exceeded',
])

export const departments = pgTable('departments', {
  id,
  name: varchar({ length: 100 }).notNull(),
  type: departmentTypeEnum().notNull(),
  description: text(),
  tlId: uuid()
    .notNull()
    .references(() => users.id),
  generationModel: text().notNull().default('gemini-2.0-flash'),
  embeddingModel: text().notNull().default('text-embedding-004'),
  ...timestamps,
})

export const departmentProviderKeys = pgTable(
  'department_provider_keys',
  {
    id,
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    provider: providerEnum().notNull(),
    encryptedApiKey: text().notNull(),
    keyStatus: keyStatusEnum().notNull().default('pending'),
    keyLastVerifiedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (t) => [unique().on(t.departmentId, t.provider)],
)
