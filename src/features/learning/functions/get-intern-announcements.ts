import { db } from '@/db/index'
import { announcementViews, announcements } from '@/db/schema/communication'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, isNotNull } from 'drizzle-orm'

export type InternAnnouncementItem = {
  id: string
  title: string
  message: string
  isPinned: boolean
  postedAt: string
  isRead: boolean
}

export const getInternAnnouncementsFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternAnnouncements'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<InternAnnouncementItem[]>> => {
    const { departmentId, user } = context

    const cohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!cohort) return ok([])

    const rows = await db.query.announcements.findMany({
      where: and(
        eq(announcements.departmentId, departmentId),
        eq(announcements.cohortId, cohort.id),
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

    const items: InternAnnouncementItem[] = rows.map((a) => ({
      id: a.id,
      title: a.title,
      message: a.message,
      isPinned: a.isPinned,
      postedAt: a.createdAt.toISOString(),
      isRead: a.views.length > 0,
    }))

    items.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      if (!a.isRead && b.isRead) return -1
      if (a.isRead && !b.isRead) return 1
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
    })

    return ok(items)
  })
