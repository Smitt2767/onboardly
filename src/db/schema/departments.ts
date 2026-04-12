import {
  DEPARTMENT_TYPES,
  EMBEDDING_MODELS,
  GENERATION_MODELS,
  KEY_STATUSES,
  PROVIDERS,
} from '@/lib/constants/enums'
import { index, pgEnum, pgTable, text, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { users } from './users'

export const departmentTypeEnum = pgEnum('department_type', DEPARTMENT_TYPES)
export const providerEnum = pgEnum('provider', PROVIDERS)
export const keyStatusEnum = pgEnum('key_status', KEY_STATUSES)
export const generationModelEnum = pgEnum('generation_model', GENERATION_MODELS)
export const embeddingModelEnum = pgEnum('embedding_model', EMBEDDING_MODELS)

export const departments = pgTable(
  'departments',
  {
    id,
    name: varchar({ length: 100 }).notNull(),
    type: departmentTypeEnum().notNull(),
    description: text(),
    tlId: uuid()
      .notNull()
      .references(() => users.id),
    generationModel: generationModelEnum().notNull().default('gemini-2.0-flash'),
    embeddingModel: embeddingModelEnum().notNull().default('gemini-embedding-001'),
    ...timestamps,
  },
  (t) => [index('departments_tl_id_idx').on(t.tlId)],
)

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
