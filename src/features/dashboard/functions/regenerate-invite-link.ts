import { db } from '@/db/index'
import { cohorts } from '@/db/schema/cohorts'
import {
  deleteInviteTokensByDepartment,
  insertInviteToken,
} from '@/features/setup/dal/invite-tokens'
import { env } from '@/lib/env/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'

export const regenerateInviteLinkFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('regenerateInviteLink'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(
    async ({ context }): Promise<ApiSuccess<{ token: string; url: string }>> => {
      const { departmentId, user } = context

      const activeCohort = await db.query.cohorts.findFirst({
        where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
      })

      if (!activeCohort) throw AppError.badRequest('No active cohort found.')

      await deleteInviteTokensByDepartment(departmentId)

      const record = await insertInviteToken({
        departmentId,
        cohortId: activeCohort.id,
        createdBy: user.id,
      })

      const url = new URL(`/join/${record.token}`, env.VITE_APP_URL).href

      return ok({ token: record.token, url })
    },
  )
