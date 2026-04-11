import { COMPLETION_TYPES } from '@/lib/constants/enums'
import { integer, numeric, pgEnum, pgTable, text, uuid, varchar, vector } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'

export const completionTypeEnum = pgEnum('completion_type', COMPLETION_TYPES)

export const skillCategories = pgTable('skill_categories', {
  id,
  departmentId: uuid()
    .notNull()
    .references(() => departments.id, { onDelete: 'cascade' }),
  name: varchar({ length: 100 }).notNull(),
  colour: varchar({ length: 20 }).notNull(),
  position: integer().notNull(),
  ...timestamps,
})

export const skills = pgTable('skills', {
  id,
  categoryId: uuid()
    .notNull()
    .references(() => skillCategories.id, { onDelete: 'cascade' }),
  departmentId: uuid()
    .notNull()
    .references(() => departments.id, { onDelete: 'cascade' }),
  name: varchar({ length: 200 }).notNull(),
  description: text(),
  estimatedHours: numeric({ precision: 5, scale: 2 }).notNull(),
  completionType: completionTypeEnum().notNull(),
  tlNote: text(),
  position: integer().notNull(),
  ...timestamps,
})

export const skillChunks = pgTable('skill_chunks', {
  id,
  skillId: uuid()
    .notNull()
    .references(() => skills.id, { onDelete: 'cascade' }),
  departmentId: uuid()
    .notNull()
    .references(() => departments.id, { onDelete: 'cascade' }),
  text: text().notNull(),
  embedding: vector({ dimensions: 768 }),
  ...timestamps,
})
