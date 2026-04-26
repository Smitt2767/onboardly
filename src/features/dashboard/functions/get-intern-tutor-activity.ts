import { db } from '@/db/index'
import { tutorMessages } from '@/db/schema/notes'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, count, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

export type TutorActivityItem = {
  id: string
  questionText: string
  skillName: string | null
  askedAt: string
}

export type TutorActivityResponse = {
  totalAllTime: number
  totalToday: number
  recentQuestions: TutorActivityItem[]
}

export const getInternTutorActivityFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternTutorActivity'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string() }))
  .handler(async ({ data }): Promise<ApiSuccess<TutorActivityResponse>> => {
    const { internId } = data

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [allMessages, totalCount, todayCount] = await Promise.all([
      db.query.tutorMessages.findMany({
        where: and(eq(tutorMessages.internId, internId), eq(tutorMessages.role, 'user')),
        with: { skill: { columns: { name: true } } },
        orderBy: (t, { desc }) => desc(t.createdAt),
        limit: 20,
      }),
      db
        .select({ cnt: count() })
        .from(tutorMessages)
        .where(and(eq(tutorMessages.internId, internId), eq(tutorMessages.role, 'user'))),
      db
        .select({ cnt: count() })
        .from(tutorMessages)
        .where(
          and(
            eq(tutorMessages.internId, internId),
            eq(tutorMessages.role, 'user'),
            sql`${tutorMessages.createdAt} >= ${today}`,
          ),
        ),
    ])

    const recentQuestions: TutorActivityItem[] = allMessages.map((m) => ({
      id: m.id,
      questionText: m.content.slice(0, 200),
      skillName: m.skill?.name ?? null,
      askedAt: m.createdAt.toISOString(),
    }))

    return ok({
      totalAllTime: totalCount[0]?.cnt ?? 0,
      totalToday: todayCount[0]?.cnt ?? 0,
      recentQuestions,
    })
  })
