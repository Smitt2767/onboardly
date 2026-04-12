import { DOCUMENT_STATUSES } from '@/lib/constants/enums'
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  vector,
} from 'drizzle-orm/pg-core'
import { id, timestamps } from '../helpers'
import { departments } from './departments'

export const documentStatusEnum = pgEnum('document_status', DOCUMENT_STATUSES)

export const documents = pgTable(
  'documents',
  {
    id,
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    name: varchar({ length: 255 }).notNull(),
    fileUrl: text().notNull(),
    fileHash: varchar({ length: 64 }).notNull(),
    mimeType: varchar({ length: 100 }).notNull(),
    status: documentStatusEnum().notNull().default('pending'),
    processStep: text(),
    processProgress: integer().notNull().default(0),
    chunkCount: integer(),
    version: integer().notNull().default(1),
    previousVersionId: uuid(),
    processedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index('documents_department_id_idx').on(t.departmentId),
    index('documents_status_idx').on(t.status),
  ],
)

export const documentChunks = pgTable(
  'document_chunks',
  {
    id,
    documentId: uuid()
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    departmentId: uuid()
      .notNull()
      .references(() => departments.id, { onDelete: 'cascade' }),
    text: text().notNull(),
    embedding: vector({ dimensions: 768 }),
    position: integer().notNull(),
    tokenCount: integer(),
    ...timestamps,
  },
  (t) => [
    index('document_chunks_document_id_idx').on(t.documentId),
    index('document_chunks_department_id_idx').on(t.departmentId),
    index('document_chunks_embedding_hnsw_idx').using(
      'hnsw',
      t.embedding.op('vector_cosine_ops'),
    ),
  ],
)
