import { db } from '@/db/index'
import { announcementViews, announcements } from '@/db/schema/communication'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const inputSchema = z.object({
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
  isPinned: z.boolean(),
})

export const createAnnouncementFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('createAnnouncement'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(inputSchema)
  .handler(async ({ data, context }): Promise<ApiSuccess<{ id: string }>> => {
    const { departmentId, user } = context

    const cohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!cohort) throw new Error('No active cohort found.')

    const [created] = await db
      .insert(announcements)
      .values({
        departmentId,
        cohortId: cohort.id,
        title: data.title,
        message: data.message,
        isPinned: data.isPinned,
        createdBy: user.id,
      })
      .returning({ id: announcements.id })

    const internMembers = await db.query.departmentMembers.findMany({
      where: and(
        eq(departmentMembers.departmentId, departmentId),
        eq(departmentMembers.cohortId, cohort.id),
      ),
      with: { user: { columns: { id: true, role: true } } },
    })

    const internIds = internMembers.filter((m) => m.user.role === 'intern').map((m) => m.userId)

    if (internIds.length > 0) {
      await db.insert(announcementViews).values(
        internIds.map((userId) => ({
          announcementId: created.id,
          userId,
        })),
      )
    }

    return ok({ id: created.id })
  })
