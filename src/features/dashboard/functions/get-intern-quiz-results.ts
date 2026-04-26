import { db } from '@/db/index'
import { quizAttempts, quizzes } from '@/db/schema/learning'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export type InternQuizAttempt = {
  id: string
  skillId: string
  skillName: string
  date: string
  score: number
  percentage: number
  passed: boolean
  attemptNumber: number
}

export const getInternQuizResultsFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternQuizResults'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string() }))
  .handler(async ({ data }): Promise<ApiSuccess<InternQuizAttempt[]>> => {
    const { internId } = data

    const attempts = await db.query.quizAttempts.findMany({
      where: eq(quizAttempts.internId, internId),
      with: {
        skill: { columns: { name: true } },
      },
      orderBy: (t, { desc }) => desc(t.completedAt),
    })

    const result: InternQuizAttempt[] = attempts.map((a) => ({
      id: a.id,
      skillId: a.skillId,
      skillName: a.skill.name,
      date: a.completedAt.toISOString(),
      score: a.score,
      percentage: a.percentage,
      passed: a.passed,
      attemptNumber: a.attemptNumber,
    }))

    return ok(result)
  })
