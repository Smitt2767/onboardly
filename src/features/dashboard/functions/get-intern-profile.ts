import { db } from '@/db/index'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import { internSkillProgress } from '@/db/schema/curriculum'
import { dailyCheckIns, internScores } from '@/db/schema/progress'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { AppError } from '@/lib/utils/error'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export type InternProfileHeader = {
  intern: { id: string; name: string; email: string; joinedAt: string; cohortName: string }
  overallProgress: number
  totalPoints: number
  moodLast7Days: Array<{ date: string; mood: string | null }>
}

export const getInternProfileFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternProfile'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<InternProfileHeader>> => {
    const { departmentId } = context
    const { internId } = data

    const member = await db.query.departmentMembers.findFirst({
      where: and(
        eq(departmentMembers.userId, internId),
        eq(departmentMembers.departmentId, departmentId),
      ),
      with: { user: true, cohort: true },
    })

    if (!member) throw AppError.notFound('Intern not found in this department.')

    const [progressRows, scoreRow] = await Promise.all([
      db.query.internSkillProgress.findMany({
        where: eq(internSkillProgress.internId, internId),
        columns: { status: true },
      }),
      db.query.internScores.findFirst({
        where: and(
          eq(internScores.internId, internId),
          eq(internScores.cohortId, member.cohortId),
        ),
      }),
    ])

    const completed = progressRows.filter((p) => p.status === 'completed' || p.status === 'overridden').length
    const total = progressRows.length
    const overallProgress = total > 0 ? Math.round((completed / total) * 100) : 0

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      return d.toISOString().slice(0, 10)
    })

    const checkIns = await db.query.dailyCheckIns.findMany({
      where: and(eq(dailyCheckIns.internId, internId)),
      columns: { date: true, mood: true },
    })

    const checkInMap = new Map(checkIns.map((c) => [c.date, c.mood]))
    const moodLast7Days = days.map((date) => ({ date, mood: checkInMap.get(date) ?? null }))

    return ok({
      intern: {
        id: internId,
        name: member.user.name,
        email: member.user.email,
        joinedAt: member.joinedAt.toISOString(),
        cohortName: member.cohort.name,
      },
      overallProgress,
      totalPoints: scoreRow?.totalPoints ?? 0,
      moodLast7Days,
    })
  })
