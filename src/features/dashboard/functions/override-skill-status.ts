import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { AppError } from '@/lib/utils/error'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export const overrideSkillStatusFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('overrideSkillStatus'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string(), skillId: z.string(), reason: z.string().min(1) }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ overridden: true }>> => {
    const { internId, skillId, reason } = data
    const tlId = context.user.id

    const existing = await db.query.internSkillProgress.findFirst({
      where: and(
        eq(internSkillProgress.internId, internId),
        eq(internSkillProgress.skillId, skillId),
      ),
    })

    if (!existing) throw AppError.notFound('Skill progress record not found.')

    await db
      .update(internSkillProgress)
      .set({
        status: 'overridden',
        overriddenBy: tlId,
        overrideReason: reason,
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(internSkillProgress.internId, internId),
          eq(internSkillProgress.skillId, skillId),
        ),
      )

    return ok({ overridden: true })
  })
