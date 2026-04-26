import { db } from '@/db/index'
import { announcements } from '@/db/schema/communication'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export const deleteAnnouncementFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('deleteAnnouncement'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }): Promise<ApiSuccess<{ deleted: true }>> => {
    const existing = await db.query.announcements.findFirst({
      where: eq(announcements.id, data.id),
    })

    if (!existing) throw AppError.notFound('Announcement not found.')

    await db.delete(announcements).where(eq(announcements.id, data.id))

    return ok({ deleted: true })
  })
