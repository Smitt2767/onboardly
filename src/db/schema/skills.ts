import { COMPLETION_TYPES, SKILL_EMBED_STATUSES } from '@/lib/constants/enums'
import {
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  uuid,
  varchar,
  vector,
} from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'

export const completionTypeEnum = pgEnum('completion_type', COMPLETION_TYPES)
export const skillEmbedStatusEnum = pgEnum('skill_embed_status', SKILL_EMBED_STATUSES)

export const skillCategories = pgTable(
  'skill_categories',
  {
    id,
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    name: varchar({ length: 100 }).notNull(),
    colour: varchar({ length: 20 }).notNull(),
    position: integer().notNull(),
    ...timestamps,
  },
  (t) => [index('skill_categories_department_id_idx').on(t.departmentId)],
)

export const skills = pgTable(
  'skills',
  {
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
    embedStatus: skillEmbedStatusEnum().notNull().default('pending'),
    embedStep: text(),
    ...timestamps,
  },
  (t) => [
    index('skills_department_id_idx').on(t.departmentId),
    index('skills_category_id_idx').on(t.categoryId),
  ],
)

export const skillChunks = pgTable(
  'skill_chunks',
  {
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
  },
  (t) => [
    index('skill_chunks_skill_id_idx').on(t.skillId),
    index('skill_chunks_department_id_idx').on(t.departmentId),
    index('skill_chunks_embedding_hnsw_idx').using('hnsw', t.embedding.op('vector_cosine_ops')),
  ],
)
