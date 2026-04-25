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
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const { departmentId } = context

    const { data: schema } = await getIntakeFormSchemaByDepartment(departmentId)

    if (!schema) return ok({ schemaId: null, fields: null })

    return ok({ schemaId: schema.id, fields: schema.fields as IntakeField[] })
  })
