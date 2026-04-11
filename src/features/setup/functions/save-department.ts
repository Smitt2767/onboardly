import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { updateDepartment } from '../dal/departments.server'
import { deleteProviderKeysByDepartment } from '../dal/provider-keys.server'
import { saveDepartmentSchema } from '../schema/save-department'

export const saveDepartmentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveDepartment'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware({ withData: true }),
  ])
  .inputValidator(saveDepartmentSchema)
  .handler(async ({ data, context }) => {
    const { departmentId, department } = context

    const modelChanged =
      (data.generationModel && data.generationModel !== department!.generationModel) ||
      (data.embeddingModel && data.embeddingModel !== department!.embeddingModel)

    const updated = await updateDepartment(departmentId, data)

    if (modelChanged) {
      await deleteProviderKeysByDepartment(departmentId)
    }

    return ok({ id: updated.id, name: updated.name })
  })
