import { db } from '@/db/index'
import { taskSubmissions } from '@/db/schema/learning'
import { and, desc, eq } from 'drizzle-orm'

export async function insertTaskSubmission(data: {
  internId: string
  skillId: string
  submissionType: 'written' | 'code'
  writtenContent: string
  externalLink?: string
  repoLink?: string
  linkType?: string
  attemptNumber: number
}) {
  const [submission] = await db
    .insert(taskSubmissions)
    .values({
      internId: data.internId,
      skillId: data.skillId,
      submissionType: data.submissionType,
      writtenContent: data.writtenContent,
      externalLink: data.externalLink ?? null,
      repoLink: data.repoLink ?? null,
      linkType: data.linkType ?? null,
      attemptNumber: data.attemptNumber,
      status: 'pending_review',
    })
    .returning()
  return submission
}

export async function countTaskSubmissions(internId: string, skillId: string): Promise<number> {
  const rows = await db.query.taskSubmissions.findMany({
    where: and(eq(taskSubmissions.internId, internId), eq(taskSubmissions.skillId, skillId)),
    columns: { id: true },
  })
  return rows.length
}

export async function getLatestTaskSubmission(internId: string, skillId: string) {
  return db.query.taskSubmissions.findFirst({
    where: and(eq(taskSubmissions.internId, internId), eq(taskSubmissions.skillId, skillId)),
    orderBy: [desc(taskSubmissions.submittedAt)],
  })
}
