import { ROLES } from '@/lib/constants/enums'
import { boolean, pgEnum, pgTable, text, varchar } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'

export const roleEnum = pgEnum('role', ROLES)

export const users = pgTable('users', {
  id,
  name: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  avatarUrl: text(),
  role: roleEnum().notNull().default('team_lead'),
  ...timestamps,
})
