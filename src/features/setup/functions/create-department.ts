import { auth } from '@/lib/auth/auth.server'
import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiResponse } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { insertDepartment } from '../dal/departments.server'
import { createDepartmentSchema } from '../schema/create-department'

export const createDepartmentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('createDepartment'),
    requireRoleMiddleware('admin', 'team_lead'),
  ])
  .inputValidator(createDepartmentSchema)
  .handler(async ({ data, context }): Promise<ApiResponse<{ id: string; name: string }>> => {
    const department = await insertDepartment({ ...data, tlId: context.user.id })

    await auth.api.updateSession({
      body: { activeDepartmentId: department.id },
      headers: getRequestHeaders(),
    })

    return ok({ id: department.id, name: department.name })
  })
