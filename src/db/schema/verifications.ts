import { pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'

export const verifications = pgTable('verifications', {
  id,
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ...timestamps,
})
