import { db } from '@/db/index'
import { announcementViews, announcements } from '@/db/schema/communication'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, count, eq } from 'drizzle-orm'

export type AnnouncementItem = {
  id: string
  title: string
  message: string
  isPinned: boolean
  postedAt: string
  viewedByCount: number
  totalInterns: number
}

export const getAnnouncementsFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getAnnouncements'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<AnnouncementItem[]>> => {
    const { departmentId } = context

    const cohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!cohort) return ok([])

    const internMembers = await db.query.departmentMembers.findMany({
      where: and(
        eq(departmentMembers.departmentId, departmentId),
        eq(departmentMembers.cohortId, cohort.id),
      ),
      with: { user: { columns: { id: true, role: true } } },
    })

    const totalInterns = internMembers.filter((m) => m.user.role === 'intern').length

    const rows = await db.query.announcements.findMany({
      where: and(
        eq(announcements.departmentId, departmentId),
        eq(announcements.cohortId, cohort.id),
      ),
      with: { views: { columns: { id: true } } },
      orderBy: (t, { desc }) => desc(t.createdAt),
    })

    const items: AnnouncementItem[] = rows.map((a) => ({
      id: a.id,
      title: a.title,
      message: a.message,
      isPinned: a.isPinned,
      postedAt: a.createdAt.toISOString(),
      viewedByCount: a.views.length,
      totalInterns,
    }))

    items.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
    })

    return ok(items)
  })
