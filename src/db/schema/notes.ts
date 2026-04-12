import { boolean, index, integer, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'
import { skills } from './skills'
import { users } from './users'

export const skillFlags = pgTable(
  'skill_flags',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skillId: uuid()
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    reason: text().notNull(),
    details: text(),
    severity: text(),
    suggestedAction: text(),
    status: text().notNull().default('open'),
    ...timestamps,
  },
  (t) => [
    index('skill_flags_intern_id_idx').on(t.internId),
    index('skill_flags_skill_id_idx').on(t.skillId),
  ],
)

export const tlInternNotes = pgTable(
  'tl_intern_notes',
  {
    id,
    tlId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    content: text(),
    ...timestamps,
  },
  (t) => [unique().on(t.tlId, t.internId)],
)

export const personalNotes = pgTable(
  'personal_notes',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skillId: uuid().references(() => skills.id, { onDelete: 'set null' }),
    content: text().notNull(),
    isShared: boolean().notNull().default(false),
    ...timestamps,
  },
  (t) => [index('personal_notes_intern_id_idx').on(t.internId)],
)

export const tutorMessages = pgTable(
  'tutor_messages',
  {
    id,
    internId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    skillId: uuid().references(() => skills.id, { onDelete: 'set null' }),
    role: text().notNull(),
    content: text().notNull(),
    chunksUsed: text().array(),
    tokensUsed: integer(),
    ...timestamps,
  },
  (t) => [index('tutor_messages_intern_department_idx').on(t.internId, t.departmentId)],
)
