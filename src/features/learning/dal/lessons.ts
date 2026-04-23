import { db } from '@/db/index'
import { lessons } from '@/db/schema/learning'
import { and, eq, isNull, count } from 'drizzle-orm'

export async function countActiveLessons(internId: string, skillId: string): Promise<number> {
  const [row] = await db
    .select({ count: count() })
    .from(lessons)
    .where(
      and(eq(lessons.internId, internId), eq(lessons.skillId, skillId), isNull(lessons.archivedAt)),
    )

  return row?.count ?? 0
}

export async function getActiveLesson(internId: string, skillId: string) {
  return db.query.lessons.findFirst({
    where: and(
      eq(lessons.internId, internId),
      eq(lessons.skillId, skillId),
      isNull(lessons.archivedAt),
    ),
  })
}

export async function archivePreviousLesson(internId: string, skillId: string) {
  await db
    .update(lessons)
    .set({ archivedAt: new Date() })
    .where(
      and(eq(lessons.internId, internId), eq(lessons.skillId, skillId), isNull(lessons.archivedAt)),
    )
}

export async function insertLesson(data: {
  skillId: string
  internId: string
  departmentId: string
  content: string
  version: number
  isRegenerate: boolean
  regenerateNote?: string
}) {
  const [row] = await db
    .insert(lessons)
    .values({
      skillId: data.skillId,
      internId: data.internId,
      departmentId: data.departmentId,
      content: data.content,
      version: data.version,
      isRegenerate: data.isRegenerate,
      regenerateNote: data.regenerateNote ?? null,
      generatedAt: new Date(),
    })
    .returning({ id: lessons.id })

  return row
}
