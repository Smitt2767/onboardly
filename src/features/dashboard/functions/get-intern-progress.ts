import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import { taskSubmissions } from '@/db/schema/learning'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export type InternSkillProgressItem = {
  skillId: string
  skillName: string
  weekNumber: number
  categoryName: string
  categoryColour: string
  completionType: string
  estimatedHours: number
  status: string
  lessonStatus: string
  completedAt: string | null
  score: number | null
  submissionStatus: string | null
  timeSpentMinutes: number
  isStuck: boolean
  overrideReason: string | null
}

export const getInternProgressFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternProgress'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string() }))
  .handler(async ({ data }): Promise<ApiSuccess<InternSkillProgressItem[]>> => {
    const { internId } = data

    const progressRows = await db.query.internSkillProgress.findMany({
      where: eq(internSkillProgress.internId, internId),
      with: {
        skill: {
          with: { category: true },
        },
      },
    })

    const result: InternSkillProgressItem[] = await Promise.all(
      progressRows.map(async (row) => {
        let submissionStatus: string | null = null

        if (row.skill.completionType !== 'quiz' && row.skill.completionType !== 'self_mark') {
          const latestSub = await db.query.taskSubmissions.findFirst({
            where: and(
              eq(taskSubmissions.internId, internId),
              eq(taskSubmissions.skillId, row.skillId),
            ),
            orderBy: (t, { desc }) => desc(t.attemptNumber),
            columns: { status: true },
          })
          submissionStatus = latestSub?.status ?? null
        }

        return {
          skillId: row.skillId,
          skillName: row.skill.name,
          weekNumber: row.weekNumber,
          categoryName: row.skill.category.name,
          categoryColour: row.skill.category.colour,
          completionType: row.skill.completionType,
          estimatedHours: Number(row.skill.estimatedHours),
          status: row.status,
          lessonStatus: row.lessonStatus,
          completedAt: row.completedAt?.toISOString() ?? null,
          score: row.score,
          submissionStatus,
          timeSpentMinutes: row.timeSpentMinutes,
          isStuck: row.isStuck,
          overrideReason: row.overrideReason ?? null,
        }
      }),
    )

    return ok(result.sort((a, b) => a.weekNumber - b.weekNumber))
  })
