import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { cohorts } from './cohorts'
import { departments } from './departments'
import { users } from './users'

export const announcements = pgTable(
  'announcements',
  {
    id,
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    cohortId: uuid()
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    title: varchar({ length: 255 }).notNull(),
    message: text().notNull(),
    isPinned: boolean().notNull().default(false),
    createdBy: uuid()
      .notNull()
      .references(() => users.id),
    ...timestamps,
  },
  (t) => [index('announcements_department_cohort_idx').on(t.departmentId, t.cohortId)],
)

export const announcementViews = pgTable(
  'announcement_views',
  {
    id,
    announcementId: uuid()
      .notNull()
      .references(() => announcements.id, { onDelete: 'cascade' }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    viewedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [unique().on(t.announcementId, t.userId)],
)

export const notifications = pgTable(
  'notifications',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    message: text().notNull(),
    link: text(),
    isRead: boolean().notNull().default(false),
    ...timestamps,
  },
  (t) => [index('notifications_user_id_is_read_idx').on(t.userId, t.isRead)],
)
