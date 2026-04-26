import { db } from '@/db/index'
import { announcementViews } from '@/db/schema/communication'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, isNull } from 'drizzle-orm'

export const markAllAnnouncementsReadFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('markAllAnnouncementsRead'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<null>> => {
    await db
      .update(announcementViews)
      .set({ viewedAt: new Date() })
      .where(
        and(
          eq(announcementViews.userId, context.user.id),
          isNull(announcementViews.viewedAt),
        ),
      )

    return ok(null)
  })
