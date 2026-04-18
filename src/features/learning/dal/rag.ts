import { db } from '@/db/index'
import { documentChunks } from '@/db/schema/documents'
import { skillChunks } from '@/db/schema/skills'
import { eq, sql } from 'drizzle-orm'

export type RagChunk = {
  text: string
  similarity: number
  source: 'skill' | 'document'
}

export async function searchSkillChunks(
  embedding: number[],
  skillId: string,
  limit = 3,
): Promise<RagChunk[]> {
  const vectorLiteral = `[${embedding.join(',')}]`

  const rows = await db
    .select({
      text: skillChunks.text,
      similarity: sql<number>`1 - (${skillChunks.embedding} <=> ${vectorLiteral}::vector)`,
    })
    .from(skillChunks)
    .where(eq(skillChunks.skillId, skillId))
    .orderBy(sql`${skillChunks.embedding} <=> ${vectorLiteral}::vector`)
    .limit(limit)

  return rows.map((r) => ({ text: r.text, similarity: r.similarity, source: 'skill' as const }))
}

export async function searchDocumentChunks(
  embedding: number[],
  departmentId: string,
  limit = 8,
  minSimilarity = 0.8,
): Promise<RagChunk[]> {
  const vectorLiteral = `[${embedding.join(',')}]`

  const rows = await db
    .select({
      text: documentChunks.text,
      similarity: sql<number>`1 - (${documentChunks.embedding} <=> ${vectorLiteral}::vector)`,
    })
    .from(documentChunks)
    .where(eq(documentChunks.departmentId, departmentId))
    .orderBy(sql`${documentChunks.embedding} <=> ${vectorLiteral}::vector`)
    .limit(limit)

  return rows
    .filter((r) => r.similarity >= minSimilarity)
    .slice(0, 3)
    .map((r) => ({ text: r.text, similarity: r.similarity, source: 'document' as const }))
}

export function mergeAndRerankChunks(
  skillResults: RagChunk[],
  docResults: RagChunk[],
  maxTotal = 5,
): RagChunk[] {
  return [...skillResults, ...docResults]
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, maxTotal)
}
