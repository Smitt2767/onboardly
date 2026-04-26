import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import { personalNotes } from '@/db/schema/notes'
import { skills } from '@/db/schema/skills'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, gt, sql } from 'drizzle-orm'

export type NoteItem = {
  noteId: string
  content: string
  isShared: boolean
  skillId: string | null
  skillName: string | null
  weekNumber: number | null
  updatedAt: string
}

export const getAllNotesFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getAllNotes'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<NoteItem[]>> => {
    const { user } = context

    const rows = await db
      .select({
        noteId: personalNotes.id,
        content: personalNotes.content,
        isShared: personalNotes.isShared,
        skillId: personalNotes.skillId,
        skillName: skills.name,
        weekNumber: internSkillProgress.weekNumber,
        updatedAt: personalNotes.updatedAt,
      })
      .from(personalNotes)
      .leftJoin(skills, eq(personalNotes.skillId, skills.id))
      .leftJoin(
        internSkillProgress,
        and(
          eq(internSkillProgress.internId, user.id),
          eq(internSkillProgress.skillId, personalNotes.skillId),
        ),
      )
      .where(
        and(
          eq(personalNotes.internId, user.id),
          gt(sql`length(trim(${personalNotes.content}))`, 0),
        ),
      )
      .orderBy(sql`${personalNotes.updatedAt} desc`)

    return ok(
      rows.map((r) => ({
        noteId: r.noteId,
        content: r.content,
        isShared: r.isShared,
        skillId: r.skillId ?? null,
        skillName: r.skillName ?? null,
        weekNumber: r.weekNumber ?? null,
        updatedAt: r.updatedAt.toISOString(),
      })),
    )
  })
