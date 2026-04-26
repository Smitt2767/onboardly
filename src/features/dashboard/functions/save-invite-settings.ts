import { db } from '@/db/index'
import { inviteTokens } from '@/db/schema/cohorts'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export const saveInviteSettingsFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveInviteSettings'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(
    z.object({
      expiresAt: z.coerce.date().nullable(),
    }),
  )
  .handler(async ({ data, context }): Promise<ApiSuccess<{ saved: true }>> => {
    const { departmentId } = context

    const existing = await db.query.inviteTokens.findFirst({
      where: eq(inviteTokens.departmentId, departmentId),
    })

    if (!existing) throw AppError.notFound('No active invite link found.')

    await db
      .update(inviteTokens)
      .set({ expiresAt: data.expiresAt })
      .where(eq(inviteTokens.id, existing.id))

    return ok({ saved: true })
  })
