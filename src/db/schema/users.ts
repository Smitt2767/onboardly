import { boolean, pgEnum, pgTable, text, varchar } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'

export const roleEnum = pgEnum('role', ['admin', 'team_lead', 'intern'])

export const users = pgTable('users', {
  id,
  name: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  avatarUrl: text(),
  role: roleEnum().notNull().default('intern'),
  ...timestamps,
})
