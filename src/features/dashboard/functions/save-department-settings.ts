import { updateDepartment } from '@/features/setup/dal/departments'
import { DEPARTMENT_TYPES } from '@/lib/constants/enums'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const saveDepartmentSettingsFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveDepartmentSettings'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(
    z.object({
      name: z.string().min(1).max(100).optional(),
      type: z.enum(DEPARTMENT_TYPES).optional(),
      description: z.string().optional(),
    }),
  )
  .handler(async ({ data, context }): Promise<ApiSuccess<{ saved: true }>> => {
    await updateDepartment(context.departmentId, data)
    return ok({ saved: true })
  })
