import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { AppError } from '@/lib/utils/error'
import { getActiveCohortByDepartmentId } from '@/features/cohort/dal/cohorts'
import { createServerFn } from '@tanstack/react-start'
import { insertInviteToken } from '../dal/invite-tokens'
import { generateInviteLinkSchema } from '../schema/generate-invite-link'

export const generateInviteLinkFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('generateInviteLink'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(generateInviteLinkSchema)
  .handler(async ({ data, context }) => {
    const { departmentId, user } = context

    const { data: cohort } = await getActiveCohortByDepartmentId(departmentId)

    if (!cohort) {
      throw AppError.badRequest('No active cohort found for this department.')
    }

    const record = await insertInviteToken({
      departmentId,
      cohortId: cohort.id,
      createdBy: user.id,
      maxUses: data.maxUses,
      expiresAt: data.expiresAt,
    })

    return ok({ token: record.token, inviteUrl: `/join/${record.token}` })
  })
