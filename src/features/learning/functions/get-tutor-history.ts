import { db } from '@/db/index'
import { tutorMessages } from '@/db/schema/notes'
import { skills } from '@/db/schema/skills'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'

export type TutorHistoryMessage = {
  id: string
  role: 'user' | 'model'
  content: string
  skillId: string | null
  skillName: string | null
  chunksUsed: string[] | null
  createdAt: string
}

export const getTutorHistoryFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getTutorHistory'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<TutorHistoryMessage[]>> => {
    const { departmentId, user } = context

    const rows = await db
      .select({
        id: tutorMessages.id,
        role: tutorMessages.role,
        content: tutorMessages.content,
        skillId: tutorMessages.skillId,
        skillName: skills.name,
        chunksUsed: tutorMessages.chunksUsed,
        createdAt: tutorMessages.createdAt,
      })
      .from(tutorMessages)
      .leftJoin(skills, eq(tutorMessages.skillId, skills.id))
      .where(
        and(
          eq(tutorMessages.internId, user.id),
          eq(tutorMessages.departmentId, departmentId),
        ),
      )
      .orderBy(desc(tutorMessages.createdAt))
      .limit(20)

    const sorted = rows.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )

    return ok(
      sorted.map((r) => ({
        id: r.id,
        role: r.role as 'user' | 'model',
        content: r.content,
        skillId: r.skillId ?? null,
        skillName: r.skillName ?? null,
        chunksUsed: r.chunksUsed ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
    )
  })

export const getTutorHistoryBySkillFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getTutorHistory'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ skillId: z.string().uuid() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<TutorHistoryMessage[]>> => {
    const { departmentId, user } = context

    const rows = await db
      .select({
        id: tutorMessages.id,
        role: tutorMessages.role,
        content: tutorMessages.content,
        skillId: tutorMessages.skillId,
        skillName: skills.name,
        chunksUsed: tutorMessages.chunksUsed,
        createdAt: tutorMessages.createdAt,
      })
      .from(tutorMessages)
      .leftJoin(skills, eq(tutorMessages.skillId, skills.id))
      .where(
        and(
          eq(tutorMessages.internId, user.id),
          eq(tutorMessages.departmentId, departmentId),
          eq(tutorMessages.skillId, data.skillId),
        ),
      )
      .orderBy(desc(tutorMessages.createdAt))
      .limit(40)

    const sorted = rows.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )

    return ok(
      sorted.map((r) => ({
        id: r.id,
        role: r.role as 'user' | 'model',
        content: r.content,
        skillId: r.skillId ?? null,
        skillName: r.skillName ?? null,
        chunksUsed: r.chunksUsed ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
    )
  })
