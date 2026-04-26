import { updateDepartment } from '@/features/setup/dal/departments'
import { deleteProviderKeysByDepartment } from '@/features/setup/dal/provider-keys'
import { EMBEDDING_MODELS, GENERATION_MODELS } from '@/lib/constants/enums'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const saveAiModelSettingsFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveAiModelSettings'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware({ withData: true }),
  ])
  .inputValidator(
    z.object({
      generationModel: z.enum(GENERATION_MODELS),
      embeddingModel: z.enum(EMBEDDING_MODELS),
    }),
  )
  .handler(async ({ data, context }): Promise<ApiSuccess<{ saved: true; keysCleared: boolean }>> => {
    const { departmentId, department } = context
    if (!department) throw AppError.notFound()

    const modelChanged =
      data.generationModel !== department.generationModel ||
      data.embeddingModel !== department.embeddingModel

    if (modelChanged) {
      await deleteProviderKeysByDepartment(departmentId)
    }

    await updateDepartment(departmentId, data)

    return ok({ saved: true, keysCleared: modelChanged })
  })
