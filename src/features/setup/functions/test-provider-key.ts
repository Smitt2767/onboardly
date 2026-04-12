import { getProviderKey, updateProviderKeyStatus } from '@/features/setup/dal/provider-keys.server'
import { createAIProvider } from '@/lib/ai'
import { AppError } from '@/lib/utils/error'
import { decrypt } from '@/lib/utils/crypto'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { testProviderKeySchema } from '../schema/test-provider-key'

export const testProviderKeyFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('testProviderKey'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware({ withData: true }),
  ])
  .inputValidator(testProviderKeySchema)
  .handler(async ({ data, context }) => {
    const { provider } = data
    const { departmentId, department } = context

    const keyRow = await getProviderKey(departmentId, provider)
    if (!keyRow) {
      throw AppError.notFound()
    }

    const apiKey = decrypt(keyRow.encryptedApiKey)
    const aiProvider = createAIProvider(provider, apiKey)

    const result = await aiProvider.test(department!.generationModel)

    const keyStatus = result.success ? 'active' : 'invalid'
    await updateProviderKeyStatus(departmentId, provider, keyStatus)

    return ok({ success: result.success, keyStatus, error: result.error })
  })
