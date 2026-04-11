import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiResponse } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { insertDepartment } from '../dal/departments'
import { createDepartmentSchema } from '../schema/create-department'

export const createDepartmentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('createDepartment'),
    requireRoleMiddleware('admin', 'team_lead'),
  ])
  .inputValidator(createDepartmentSchema)
  .handler(async ({ data, context }): Promise<ApiResponse<{ id: string; name: string }>> => {
    const department = await insertDepartment({ ...data, tlId: context.user.id })
    return ok({ id: department.id, name: department.name })
  })
