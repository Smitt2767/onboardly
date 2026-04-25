import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getIntakeFormSchemaByDepartment } from '../dal/intake-form'
import type { IntakeField } from '../schema/save-intake-form-schema'

export const getIntakeFormSchemaFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getIntakeFormSchema'),
    requireRoleMiddleware('intern', 'admin', 'team_lead'),
    requireDepartmentMiddleware({ withData: true }),
  ])
  .handler(async ({ context }) => {
    const { departmentId, department } = context

    const { data: schema } = await getIntakeFormSchemaByDepartment(departmentId)

    const dept = department
      ? { name: department.name, description: department.description ?? null }
      : null

    if (!schema) return ok({ schemaId: null, fields: null, department: dept })

    return ok({ schemaId: schema.id, fields: schema.fields as IntakeField[], department: dept })
  })
