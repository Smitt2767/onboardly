import { db } from '@/db/index'
import { cohorts, departmentMembers, inviteTokens } from '@/db/schema/cohorts'
import { internSkillProgress } from '@/db/schema/curriculum'
import { documents } from '@/db/schema/documents'
import { intakeFormSchemas } from '@/db/schema/forms'
import { lessons, quizAttempts, taskSubmissions } from '@/db/schema/learning'
import { tutorMessages } from '@/db/schema/notes'
import { dailyCheckIns, internScores } from '@/db/schema/progress'
import { skills } from '@/db/schema/skills'
import { env } from '@/lib/env/client'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, count, desc, eq, gte, inArray, isNotNull } from 'drizzle-orm'

export type DashboardInternItem = {
  id: string
  name: string
  currentWeek: number
  currentSkillName: string | null
  overallProgress: number
  totalPoints: number
  latestMood: string | null
  lastActiveAt: string | null
  isStuck: boolean
}

export type ActivityEvent = {
  type: 'quiz_completed' | 'submission_received' | 'lesson_generated' | 'intern_joined'
  internName: string
  skillName: string | null
  timestamp: string
}

export type DashboardOverviewResponse = {
  cohort: {
    id: string
    name: string
    startDate: string | null
    internCount: number
    avgProgress: number
    avgScore: number
    daysSinceStart: number
  } | null
  interns: DashboardInternItem[]
  stuckAlerts: Array<{ id: string; name: string; skillName: string | null }>
  recentActivity: ActivityEvent[]
  aiUsage: { questionsToday: number; mostAskedTopic: string | null }
  setupWarnings: Array<'no_knowledge' | 'no_skills' | 'no_intake'>
  inviteUrl: string | null
}

export const getDashboardOverviewFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getDashboardOverview'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<DashboardOverviewResponse>> => {
    const { departmentId } = context

    const cohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!cohort) {
      const [docsCount, skillsCount, intakeSchema, inviteToken] = await Promise.all([
        db.select({ cnt: count() }).from(documents).where(eq(documents.departmentId, departmentId)),
        db.select({ cnt: count() }).from(skills).where(eq(skills.departmentId, departmentId)),
        db.query.intakeFormSchemas.findFirst({
          where: eq(intakeFormSchemas.departmentId, departmentId),
          columns: { id: true },
        }),
        db.query.inviteTokens.findFirst({
          where: eq(inviteTokens.departmentId, departmentId),
          columns: { token: true },
        }),
      ])

      const setupWarnings: DashboardOverviewResponse['setupWarnings'] = []
      if ((docsCount[0]?.cnt ?? 0) === 0) setupWarnings.push('no_knowledge')
      if ((skillsCount[0]?.cnt ?? 0) === 0) setupWarnings.push('no_skills')
      if (!intakeSchema) setupWarnings.push('no_intake')

      const inviteUrl = inviteToken
        ? new URL(`/join/${inviteToken.token}`, env.VITE_APP_URL).href
        : null

      return ok({
        cohort: null,
        interns: [],
        stuckAlerts: [],
        recentActivity: [],
        aiUsage: { questionsToday: 0, mostAskedTopic: null },
        setupWarnings,
        inviteUrl,
      })
    }

    const members = await db.query.departmentMembers.findMany({
      where: and(
        eq(departmentMembers.departmentId, departmentId),
        eq(departmentMembers.cohortId, cohort.id),
      ),
      with: { user: { columns: { id: true, name: true, role: true } } },
    })

    const internMembers = members.filter((m) => m.user.role === 'intern')
    const internIds = internMembers.map((m) => m.userId)

    const today = new Date().toISOString().slice(0, 10)
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const interns: DashboardInternItem[] = await Promise.all(
      internMembers.map(async (member) => {
        const internId = member.userId

        const [scoreRow, progressRows, todayCheckIn] = await Promise.all([
          db.query.internScores.findFirst({
            where: and(eq(internScores.internId, internId), eq(internScores.cohortId, cohort.id)),
          }),
          db.query.internSkillProgress.findMany({
            where: eq(internSkillProgress.internId, internId),
            with: { skill: { columns: { name: true } } },
          }),
          db.query.dailyCheckIns.findFirst({
            where: and(eq(dailyCheckIns.internId, internId), eq(dailyCheckIns.date, today)),
            columns: { mood: true },
          }),
        ])

        const completed = progressRows.filter(
          (p) => p.status === 'completed' || p.status === 'overridden',
        ).length
        const total = progressRows.length
        const overallProgress = total > 0 ? Math.round((completed / total) * 100) : 0

        const inProgressRow = progressRows.find(
          (p) => p.status !== 'not_started' && p.status !== 'completed' && p.status !== 'overridden',
        )
        const currentWeek = inProgressRow?.weekNumber ?? progressRows[0]?.weekNumber ?? 1
        const currentSkillName = inProgressRow?.skill?.name ?? null

        const lastCompleted = progressRows
          .filter((p) => p.completedAt)
          .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())[0]

        const isStuck = progressRows.some((p) => p.isStuck)

        return {
          id: internId,
          name: member.user.name,
          currentWeek,
          currentSkillName,
          overallProgress,
          totalPoints: scoreRow?.totalPoints ?? 0,
          latestMood: todayCheckIn?.mood ?? null,
          lastActiveAt: lastCompleted?.completedAt?.toISOString() ?? null,
          isStuck,
        }
      }),
    )

    const avgProgress =
      interns.length > 0
        ? Math.round(interns.reduce((s, i) => s + i.overallProgress, 0) / interns.length)
        : 0
    const avgScore =
      interns.length > 0
        ? Math.round(interns.reduce((s, i) => s + i.totalPoints, 0) / interns.length)
        : 0

    const startDate = cohort.startDate ? new Date(cohort.startDate) : null
    const daysSinceStart = startDate
      ? Math.max(0, Math.floor((Date.now() - startDate.getTime()) / 86_400_000))
      : 0

    const stuckAlerts = interns
      .filter((i) => i.isStuck)
      .map((i) => ({ id: i.id, name: i.name, skillName: i.currentSkillName }))

    const [recentQuizzes, recentSubmissions, recentLessons, recentJoins, aiData, setupData, inviteData] =
      await Promise.all([
        internIds.length > 0
          ? db.query.quizAttempts.findMany({
              where: and(
                inArray(quizAttempts.internId, internIds),
                eq(quizAttempts.passed, true),
              ),
              with: {
                intern: { columns: { name: true } },
                skill: { columns: { name: true } },
              },
              orderBy: (t, { desc: d }) => d(t.completedAt),
              limit: 10,
            })
          : Promise.resolve([]),

        internIds.length > 0
          ? db.query.taskSubmissions.findMany({
              where: inArray(taskSubmissions.internId, internIds),
              with: {
                intern: { columns: { name: true } },
                skill: { columns: { name: true } },
              },
              orderBy: (t, { desc: d }) => d(t.submittedAt),
              limit: 10,
            })
          : Promise.resolve([]),

        db.query.lessons.findMany({
          where: eq(lessons.departmentId, departmentId),
          with: {
            intern: { columns: { name: true } },
            skill: { columns: { name: true } },
          },
          orderBy: (t, { desc: d }) => d(t.generatedAt),
          limit: 10,
        }),

        db.query.departmentMembers.findMany({
          where: and(
            eq(departmentMembers.cohortId, cohort.id),
            eq(departmentMembers.departmentId, departmentId),
          ),
          with: { user: { columns: { name: true, role: true } } },
          orderBy: (t, { desc: d }) => d(t.joinedAt),
          limit: 20,
        }),

        Promise.all([
          db
            .select({ cnt: count() })
            .from(tutorMessages)
            .where(
              and(
                eq(tutorMessages.departmentId, departmentId),
                eq(tutorMessages.role, 'user'),
                gte(tutorMessages.createdAt, todayStart),
              ),
            ),
          db
            .select({ skillId: tutorMessages.skillId, cnt: count() })
            .from(tutorMessages)
            .where(
              and(
                eq(tutorMessages.departmentId, departmentId),
                eq(tutorMessages.role, 'user'),
                isNotNull(tutorMessages.skillId),
              ),
            )
            .groupBy(tutorMessages.skillId)
            .orderBy(desc(count()))
            .limit(1),
        ]),

        Promise.all([
          db
            .select({ cnt: count() })
            .from(documents)
            .where(eq(documents.departmentId, departmentId)),
          db.select({ cnt: count() }).from(skills).where(eq(skills.departmentId, departmentId)),
          db.query.intakeFormSchemas.findFirst({
            where: eq(intakeFormSchemas.departmentId, departmentId),
            columns: { id: true },
          }),
        ]),

        db.query.inviteTokens.findFirst({
          where: eq(inviteTokens.departmentId, departmentId),
          columns: { token: true },
        }),
      ])

    const [questionsTodayRows, topTopicRows] = aiData
    const questionsToday = questionsTodayRows[0]?.cnt ?? 0

    let mostAskedTopic: string | null = null
    const topSkillId = topTopicRows[0]?.skillId
    if (topSkillId) {
      const skill = await db.query.skills.findFirst({
        where: eq(skills.id, topSkillId),
        columns: { name: true },
      })
      mostAskedTopic = skill?.name ?? null
    }

    const [docsCount, skillsCount, intakeSchema] = setupData
    const setupWarnings: DashboardOverviewResponse['setupWarnings'] = []
    if ((docsCount[0]?.cnt ?? 0) === 0) setupWarnings.push('no_knowledge')
    if ((skillsCount[0]?.cnt ?? 0) === 0) setupWarnings.push('no_skills')
    if (!intakeSchema) setupWarnings.push('no_intake')

    const inviteUrl = inviteData
      ? new URL(`/join/${inviteData.token}`, env.VITE_APP_URL).href
      : null

    const activityEvents: ActivityEvent[] = [
      ...recentQuizzes.map((q) => ({
        type: 'quiz_completed' as const,
        internName: q.intern?.name ?? 'Unknown',
        skillName: q.skill?.name ?? null,
        timestamp: q.completedAt.toISOString(),
      })),
      ...recentSubmissions.map((s) => ({
        type: 'submission_received' as const,
        internName: s.intern?.name ?? 'Unknown',
        skillName: s.skill?.name ?? null,
        timestamp: s.submittedAt.toISOString(),
      })),
      ...recentLessons.map((l) => ({
        type: 'lesson_generated' as const,
        internName: l.intern?.name ?? 'Unknown',
        skillName: l.skill?.name ?? null,
        timestamp: l.generatedAt.toISOString(),
      })),
      ...recentJoins
        .filter((m) => m.user.role === 'intern')
        .map((m) => ({
          type: 'intern_joined' as const,
          internName: m.user.name,
          skillName: null,
          timestamp: m.joinedAt.toISOString(),
        })),
    ]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20)

    return ok({
      cohort: {
        id: cohort.id,
        name: cohort.name,
        startDate: cohort.startDate?.toISOString() ?? null,
        internCount: internMembers.length,
        avgProgress,
        avgScore,
        daysSinceStart,
      },
      interns,
      stuckAlerts,
      recentActivity: activityEvents,
      aiUsage: { questionsToday, mostAskedTopic },
      setupWarnings,
      inviteUrl,
    })
  })
