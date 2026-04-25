import { AppError } from '@/lib/utils/error'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getValidInviteToken } from '../dal/invite-tokens'
import { validateInviteTokenSchema } from '../schema/validate-invite-token'

export const validateInviteTokenFn = createServerFn({ method: 'GET' })
  .middleware([rateLimitMiddleware('validateInviteToken')])
  .inputValidator(validateInviteTokenSchema)
  .handler(async ({ data }) => {
    const record = await getValidInviteToken(data.token)

    if (!record) {
      throw AppError.badRequest('Invalid invite token.')
    }

    if (record.expiresAt && record.expiresAt < new Date()) {
      throw AppError.badRequest('This invite link has expired.')
    }

    return ok({
      departmentId: record.departmentId,
      departmentName: record.departmentName,
      departmentType: record.departmentType,
      cohortId: record.cohortId,
      tlName: record.tlName,
    })
  })
