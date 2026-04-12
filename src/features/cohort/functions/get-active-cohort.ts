import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiResponse } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getActiveCohortByDepartmentId } from '../dal/cohorts.server'

const getActiveCohortSchema = z.object({
  departmentId: z.string().uuid(),
})

export const getActiveCohortFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getActiveCohort'),
    requireRoleMiddleware('admin', 'team_lead'),
  ])
  .inputValidator(getActiveCohortSchema)
  .handler(async ({ data }): Promise<ApiResponse<{ id: string; name: string } | null>> => {
    const { data: cohort } = await getActiveCohortByDepartmentId(data.departmentId)
    if (!cohort) return ok(null)
    return ok({ id: cohort.id, name: cohort.name })
  })
