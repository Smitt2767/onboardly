import { db } from '@/db/index'
import { announcementViews, announcements } from '@/db/schema/communication'
import { curriculums, internSkillProgress } from '@/db/schema/curriculum'
import { internProfiles } from '@/db/schema/forms'
import { dailyCheckIns, internScores } from '@/db/schema/progress'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, desc, eq, isNotNull } from 'drizzle-orm'
import type { CurriculumOutline } from '@/features/learn/types/curriculum'
import { cohorts } from '@/db/schema/cohorts'

type IsToday = 'weekend' | 'no_skill_today' | 'skill'

type TodaysFocus = {
  skillId: string
  skillName: string
  weekNumber: number
  completionType: string
  estimatedHours: number
  lessonStatus: string
  overallSkillStatus: string
  isToday: IsToday
} | null

type WeeklyProgress = {
  weekNumber: number
  theme: string
  weeklyGoal: string
  encouragement: string
  totalSkillsInWeek: number
  coreSkillsInWeek: number
  coreSkillsCompleted: number
  skills: Array<{
    skillId: string
    skillName: string
    priority: 'core' | 'supplementary'
    completionType: string
    status: string
  }>
} | null

export type InternDashboardData = {
  intern: {
    name: string
    timezone: string
  }
  checkIn: {
    doneToday: boolean
    consecutiveSkips: number
  }
  todaysFocus: TodaysFocus
  weeklyProgress: WeeklyProgress
  announcementsPreview: Array<{
    id: string
    title: string
    isPinned: boolean
    postedAt: string
    isRead: boolean
  }>
  unreadAnnouncementsCount: number
  score: {
    totalPoints: number
  }
}

function getInternLocalDate(timezone: string): { dateStr: string; dayName: string } {
  const now = new Date()
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  const dateStr = formatter.format(now) // YYYY-MM-DD
  const dayFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'long',
  })
  const dayName = dayFormatter.format(now)
  return { dateStr, dayName }
}

function computeTodaysFocus(
  outline: CurriculumOutline,
  progressMap: Map<string, { lessonStatus: string; status: string }>,
  dayName: string,
): TodaysFocus {
  if (dayName === 'Saturday' || dayName === 'Sunday') {
    return { skillId: '', skillName: '', weekNumber: 0, completionType: '', estimatedHours: 0, lessonStatus: '', overallSkillStatus: '', isToday: 'weekend' }
  }

  for (const week of outline.weeks) {
    for (const skill of week.skills) {
      const progress = progressMap.get(skill.skillId)
      if (!progress || progress.status === 'completed') continue

      const todayBreakdown = skill.dailyBreakdown.find((d) => d.day === dayName)
      if (!todayBreakdown) continue

      return {
        skillId: skill.skillId,
        skillName: skill.skillName,
        weekNumber: week.weekNumber,
        completionType: skill.completionType,
        estimatedHours: todayBreakdown.durationMinutes / 60,
        lessonStatus: progress.lessonStatus,
        overallSkillStatus: progress.status,
        isToday: 'skill',
      }
    }
  }

  return {
    skillId: '',
    skillName: '',
    weekNumber: 0,
    completionType: '',
    estimatedHours: 0,
    lessonStatus: '',
    overallSkillStatus: '',
    isToday: 'no_skill_today',
  }
}

function computeWeeklyProgress(
  outline: CurriculumOutline,
  progressMap: Map<string, { lessonStatus: string; status: string }>,
): WeeklyProgress {
  // Find the active week: first week where not all core skills are completed
  let activeWeek = outline.weeks[0]
  for (const week of outline.weeks) {
    const coreSkills = week.skills.filter((s) => s.priority === 'core')
    const allCoreCompleted = coreSkills.every((s) => {
      const p = progressMap.get(s.skillId)
      return p?.status === 'completed'
    })
    if (!allCoreCompleted) {
      activeWeek = week
      break
    }
    activeWeek = week
  }

  if (!activeWeek) return null

  const coreSkills = activeWeek.skills.filter((s) => s.priority === 'core')
  const coreSkillsCompleted = coreSkills.filter((s) => {
    const p = progressMap.get(s.skillId)
    return p?.status === 'completed'
  }).length

  return {
    weekNumber: activeWeek.weekNumber,
    theme: activeWeek.theme,
    weeklyGoal: activeWeek.weeklyGoal,
    encouragement: activeWeek.encouragement,
    totalSkillsInWeek: activeWeek.skills.length,
    coreSkillsInWeek: coreSkills.length,
    coreSkillsCompleted,
    skills: activeWeek.skills.map((s) => ({
      skillId: s.skillId,
      skillName: s.skillName,
      priority: s.priority,
      completionType: s.completionType,
      status: progressMap.get(s.skillId)?.status ?? 'not_started',
    })),
  }
}

export const getInternDashboardFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternDashboard'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<InternDashboardData>> => {
    const { departmentId, user } = context

    // Get intern profile for timezone
    const internProfile = await db.query.internProfiles.findFirst({
      where: eq(internProfiles.userId, user.id),
      columns: { timezone: true },
    })
    const timezone = internProfile?.timezone ?? 'UTC'

    // Get intern name
    const internName = user.name ?? 'Intern'

    // Compute local date
    const { dateStr, dayName } = getInternLocalDate(timezone)

    // Check today's check-in
    const todayCheckIn = await db.query.dailyCheckIns.findFirst({
      where: and(eq(dailyCheckIns.internId, user.id), eq(dailyCheckIns.date, dateStr)),
      columns: { mood: true, consecutiveSkips: true },
    })

    // Get most recent check-in for consecutiveSkips (if today not found)
    let consecutiveSkips = 0
    if (!todayCheckIn) {
      const latestCheckIn = await db.query.dailyCheckIns.findFirst({
        where: eq(dailyCheckIns.internId, user.id),
        orderBy: [desc(dailyCheckIns.createdAt)],
        columns: { consecutiveSkips: true },
      })
      consecutiveSkips = latestCheckIn?.consecutiveSkips ?? 0
    } else {
      consecutiveSkips = todayCheckIn.consecutiveSkips
    }

    const doneToday = todayCheckIn != null

    // Get curriculum
    const activeCohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
      columns: { id: true },
    })

    let todaysFocus: TodaysFocus = null
    let weeklyProgress: WeeklyProgress = null

    if (activeCohort) {
      const curriculum = await db.query.curriculums.findFirst({
        where: and(
          eq(curriculums.internId, user.id),
          eq(curriculums.cohortId, activeCohort.id),
        ),
        columns: { outline: true },
      })

      if (curriculum) {
        const outline = curriculum.outline as CurriculumOutline

        // Get all skill progress for this intern
        const progressRows = await db.query.internSkillProgress.findMany({
          where: eq(internSkillProgress.internId, user.id),
          columns: { skillId: true, lessonStatus: true, status: true },
        })

        const progressMap = new Map(
          progressRows.map((r) => [r.skillId, { lessonStatus: r.lessonStatus, status: r.status }]),
        )

        todaysFocus = computeTodaysFocus(outline, progressMap, dayName)
        weeklyProgress = computeWeeklyProgress(outline, progressMap)
      }
    }

    // Announcements preview (latest 2, pinned first)
    const cohortForAnnouncements = activeCohort
    let announcementsPreview: InternDashboardData['announcementsPreview'] = []
    let unreadAnnouncementsCount = 0

    if (cohortForAnnouncements) {
      const announcementRows = await db.query.announcements.findMany({
        where: and(
          eq(announcements.departmentId, departmentId),
          eq(announcements.cohortId, cohortForAnnouncements.id),
        ),
        with: {
          views: {
            where: and(
              eq(announcementViews.userId, user.id),
              isNotNull(announcementViews.viewedAt),
            ),
            columns: { id: true },
          },
        },
      })

      announcementRows.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1
        if (!a.isPinned && b.isPinned) return 1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

      unreadAnnouncementsCount = announcementRows.filter((a) => a.views.length === 0).length

      announcementsPreview = announcementRows.slice(0, 2).map((a) => ({
        id: a.id,
        title: a.title,
        isPinned: a.isPinned,
        postedAt: a.createdAt.toISOString(),
        isRead: a.views.length > 0,
      }))
    }

    // Score
    const scoreRow = await db.query.internScores.findFirst({
      where: eq(internScores.internId, user.id),
      columns: { totalPoints: true },
    })

    return ok({
      intern: { name: internName, timezone },
      checkIn: { doneToday, consecutiveSkips },
      todaysFocus,
      weeklyProgress,
      announcementsPreview,
      unreadAnnouncementsCount,
      score: { totalPoints: scoreRow?.totalPoints ?? 0 },
    })
  })
