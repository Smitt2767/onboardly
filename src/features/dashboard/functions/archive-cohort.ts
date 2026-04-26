import { db } from '@/db/index'
import { cohorts } from '@/db/schema/cohorts'
import { insertCohort } from '@/features/cohort/dal/cohorts'
import { deleteInviteTokensByDepartment } from '@/features/setup/dal/invite-tokens'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export const archiveCohortFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('archiveCohort'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ newCohortName: z.string().min(1).max(100) }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ cohortId: string }>> => {
    const { departmentId } = context

    const activeCohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!activeCohort) throw AppError.badRequest('No active cohort to archive.')

    await deleteInviteTokensByDepartment(departmentId)

    const newCohort = await insertCohort({ departmentId, name: data.newCohortName })

    return ok({ cohortId: newCohort.id })
  })
