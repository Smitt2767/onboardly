import { db } from '@/db/index'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import { internSkillProgress } from '@/db/schema/curriculum'
import { taskSubmissions } from '@/db/schema/learning'
import { dailyCheckIns, internScores } from '@/db/schema/progress'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, count, eq } from 'drizzle-orm'

export type InternListItem = {
  id: string
  name: string
  email: string
  joinedAt: string
  overallProgress: number
  totalPoints: number
  currentWeek: number
  lastActiveAt: string | null
  todayMood: string | null
  consecutiveSkips: number
  isStuck: boolean
  submissionsAwaitingReview: number
}

export type InternsListResponse = {
  cohort: { id: string; name: string; startDate: string | null; internCount: number }
  interns: InternListItem[]
}

export const getInternsListFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternsList'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<InternsListResponse>> => {
    const { departmentId } = context

    const cohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!cohort) {
      return ok({
        cohort: { id: '', name: 'No active cohort', startDate: null, internCount: 0 },
        interns: [],
      })
    }

    const members = await db.query.departmentMembers.findMany({
      where: and(
        eq(departmentMembers.departmentId, departmentId),
        eq(departmentMembers.cohortId, cohort.id),
      ),
      with: { user: { columns: { id: true, name: true, email: true, role: true } } },
    })

    const internMembers = members.filter((m) => m.user.role === 'intern')

    const today = new Date().toISOString().slice(0, 10)

    const interns: InternListItem[] = await Promise.all(
      internMembers.map(async (member) => {
        const internId = member.userId

        const [scoreRow, progressRows, todayCheckIn, pendingSubmissions] = await Promise.all([
          db.query.internScores.findFirst({
            where: and(eq(internScores.internId, internId), eq(internScores.cohortId, cohort.id)),
          }),
          db.query.internSkillProgress.findMany({
            where: eq(internSkillProgress.internId, internId),
            columns: { status: true, weekNumber: true, completedAt: true, isStuck: true },
          }),
          db.query.dailyCheckIns.findFirst({
            where: and(eq(dailyCheckIns.internId, internId), eq(dailyCheckIns.date, today)),
            columns: { mood: true, consecutiveSkips: true },
          }),
          db
            .select({ cnt: count() })
            .from(taskSubmissions)
            .where(
              and(
                eq(taskSubmissions.internId, internId),
                eq(taskSubmissions.status, 'pending_review'),
              ),
            ),
        ])

        const completed = progressRows.filter(
          (p) => p.status === 'completed' || p.status === 'overridden',
        ).length
        const total = progressRows.length
        const overallProgress = total > 0 ? Math.round((completed / total) * 100) : 0

        const inProgressRow = progressRows.find(
          (p) =>
            p.status !== 'not_started' && p.status !== 'completed' && p.status !== 'overridden',
        )
        const currentWeek = inProgressRow?.weekNumber ?? progressRows[0]?.weekNumber ?? 1

        const lastCompleted = progressRows
          .filter((p) => p.completedAt)
          .sort(
            (a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime(),
          )[0]

        const isStuck = progressRows.some((p) => p.isStuck)

        return {
          id: internId,
          name: member.user.name,
          email: member.user.email,
          joinedAt: member.joinedAt.toISOString(),
          overallProgress,
          totalPoints: scoreRow?.totalPoints ?? 0,
          currentWeek,
          lastActiveAt: lastCompleted?.completedAt?.toISOString() ?? null,
          todayMood: todayCheckIn?.mood ?? null,
          consecutiveSkips: todayCheckIn?.consecutiveSkips ?? 0,
          isStuck,
          submissionsAwaitingReview: pendingSubmissions[0]?.cnt ?? 0,
        }
      }),
    )

    return ok({
      cohort: {
        id: cohort.id,
        name: cohort.name,
        startDate: cohort.startDate?.toISOString() ?? null,
        internCount: internMembers.length,
      },
      interns,
    })
  })
