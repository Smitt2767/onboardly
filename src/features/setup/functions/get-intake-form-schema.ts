import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getIntakeFormSchemaByDepartment } from '../dal/intake-form'
import type { IntakeField } from '../schema/save-intake-form-schema'

export const getIntakeFormSchemaFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getIntakeFormSchema'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const { departmentId } = context

    const { data: schema } = await getIntakeFormSchemaByDepartment(departmentId)

    if (!schema) {
      throw AppError.notFound('Intake form not found for this department.')
    }

    return ok({ schemaId: schema.id, fields: schema.fields as IntakeField[] })
  })
