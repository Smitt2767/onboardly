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

const inputSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200).optional(),
  message: z.string().min(1).max(5000).optional(),
  isPinned: z.boolean().optional(),
})

export const updateAnnouncementFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('updateAnnouncement'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(inputSchema)
  .handler(async ({ data }): Promise<ApiSuccess<{ updated: true }>> => {
    const { id, ...fields } = data

    const existing = await db.query.announcements.findFirst({
      where: eq(announcements.id, id),
    })

    if (!existing) throw AppError.notFound('Announcement not found.')

    await db
      .update(announcements)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(announcements.id, id))

    return ok({ updated: true })
  })
