import { db } from '@/db/index'
import { departments } from '@/db/schema/departments'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export const deleteDepartmentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('deleteDepartment'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware({ withData: true }),
  ])
  .inputValidator(z.object({ confirmName: z.string().min(1) }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ deleted: true }>> => {
    const { departmentId, department } = context
    if (!department) throw AppError.notFound()

    if (data.confirmName !== department.name) {
      throw AppError.badRequest('Department name does not match.')
    }

    await db.delete(departments).where(eq(departments.id, departmentId))

    return ok({ deleted: true })
  })
