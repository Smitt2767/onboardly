import { db } from '@/db/index'
import { announcementViews } from '@/db/schema/communication'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, isNull } from 'drizzle-orm'
import { z } from 'zod'

export const markAnnouncementReadFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('markAnnouncementRead'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ announcementId: z.string().uuid() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<null>> => {
    await db
      .update(announcementViews)
      .set({ viewedAt: new Date() })
      .where(
        and(
          eq(announcementViews.announcementId, data.announcementId),
          eq(announcementViews.userId, context.user.id),
          isNull(announcementViews.viewedAt),
        ),
      )

    return ok(null)
  })
