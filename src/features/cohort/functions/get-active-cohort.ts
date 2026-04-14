import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiResponse } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getActiveCohortByDepartmentId } from '../dal/cohorts'

export const getActiveCohortFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getActiveCohort'),
    requireRoleMiddleware('admin', 'team_lead', 'intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiResponse<{ id: string; name: string } | null>> => {
    const { data: cohort } = await getActiveCohortByDepartmentId(context.departmentId)
    if (!cohort) return ok(null)
    return ok({ id: cohort.id, name: cohort.name })
  })
