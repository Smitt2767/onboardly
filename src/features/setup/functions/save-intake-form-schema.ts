import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { upsertIntakeFormSchema } from '../dal/intake-form'
import { saveIntakeFormSchemaSchema } from '../schema/save-intake-form-schema'

export const saveIntakeFormSchemaFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveIntakeFormSchema'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(saveIntakeFormSchemaSchema)
  .handler(async ({ data, context }) => {
    const { departmentId } = context

    const schema = await upsertIntakeFormSchema(departmentId, data.fields)

    return ok({ schemaId: schema.id })
  })
