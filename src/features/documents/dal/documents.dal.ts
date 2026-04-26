import { db } from '@/db/index'
import { documentChunks, documents } from '@/db/schema/documents'
import type { DocumentStatus } from '@/lib/constants/enums'
import { and, count, eq } from 'drizzle-orm'

export async function createDocument(data: {
  id: string
  departmentId: string
  name: string
  fileUrl: string
  fileHash: string
  mimeType: string
}) {
  const [row] = await db
    .insert(documents)
    .values({ ...data, status: 'pending' })
    .returning({ id: documents.id, name: documents.name })
  return row
}

export async function countDocumentsByDepartment(departmentId: string) {
  const [row] = await db
    .select({ count: count() })
    .from(documents)
    .where(eq(documents.departmentId, departmentId))
  return row?.count ?? 0
}

export async function getDocumentsByDepartment(departmentId: string) {
  return db.query.documents.findMany({
    where: eq(documents.departmentId, departmentId),
    columns: {
      id: true,
      name: true,
      status: true,
      processStep: true,
      processProgress: true,
      chunkCount: true,
      createdAt: true,
    },
  })
}

export async function getDocumentById(id: string) {
  return db.query.documents.findFirst({
    where: eq(documents.id, id),
  })
}

export async function getDocumentByHash(departmentId: string, fileHash: string) {
  return db.query.documents.findFirst({
    where: (t, { and, eq }) => and(eq(t.departmentId, departmentId), eq(t.fileHash, fileHash)),
    columns: { id: true, name: true },
  })
}

export async function updateDocumentProgress(
  id: string,
  data: {
    status?: DocumentStatus
    processStep?: string
    processProgress?: number
    chunkCount?: number
    processedAt?: Date
  },
) {
  await db.update(documents).set(data).where(eq(documents.id, id))
}

export async function deleteDocumentChunks(documentId: string) {
  await db.delete(documentChunks).where(eq(documentChunks.documentId, documentId))
}

export async function getDocumentsForDashboard(departmentId: string) {
  return db.query.documents.findMany({
    where: eq(documents.departmentId, departmentId),
    columns: {
      id: true,
      name: true,
      status: true,
      processStep: true,
      processProgress: true,
      chunkCount: true,
      version: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: (t, { desc }) => [desc(t.updatedAt)],
  })
}

export async function deleteDocumentById(id: string, departmentId: string) {
  await db.delete(documents).where(and(eq(documents.id, id), eq(documents.departmentId, departmentId)))
}

export async function getDocumentVersionsByName(departmentId: string, name: string) {
  return db.query.documents.findMany({
    where: (t, { and, eq }) => and(eq(t.departmentId, departmentId), eq(t.name, name)),
    columns: {
      id: true,
      version: true,
      chunkCount: true,
      name: true,
      createdAt: true,
    },
    orderBy: (t, { desc }) => [desc(t.version)],
  })
}

export async function insertDocumentChunks(
  chunks: Array<{
    id: string
    documentId: string
    departmentId: string
    text: string
    embedding: number[]
    position: number
    tokenCount: number
  }>,
) {
  if (chunks.length === 0) return
  await db.insert(documentChunks).values(chunks)
}
