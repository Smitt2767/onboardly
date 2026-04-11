import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'
import { users } from './users'

export const sessions = pgTable('sessions', {
  id,
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  token: text().notNull().unique(),
  ipAddress: text(),
  userAgent: text(),
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  activeDepartmentId: uuid().references(() => departments.id, { onDelete: 'set null' }),
  ...timestamps,
})
