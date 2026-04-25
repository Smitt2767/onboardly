import { db } from '@/db/index'
import { personalNotes } from '@/db/schema/notes'
import { and, eq } from 'drizzle-orm'

export async function getPersonalNote(internId: string, skillId: string) {
  return db.query.personalNotes.findFirst({
    where: and(eq(personalNotes.internId, internId), eq(personalNotes.skillId, skillId)),
  })
}

export async function savePersonalNote(
  internId: string,
  skillId: string,
  data: { content: string; isShared: boolean },
) {
  const existing = await getPersonalNote(internId, skillId)
  if (existing) {
    await db
      .update(personalNotes)
      .set({ content: data.content, isShared: data.isShared, updatedAt: new Date() })
      .where(eq(personalNotes.id, existing.id))
  } else {
    await db.insert(personalNotes).values({
      internId,
      skillId,
      content: data.content,
      isShared: data.isShared,
    })
  }
}
