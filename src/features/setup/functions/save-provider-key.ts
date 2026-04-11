import { encrypt } from '@/lib/utils/crypto'
import { maskKey } from '@/lib/utils/mask-key'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { upsertProviderKey } from '../dal/provider-keys.server'
import { saveProviderKeySchema } from '../schema/save-provider-key'


export const saveDeptProviderKeyFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveDeptProviderKey'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(saveProviderKeySchema)
  .handler(
    async ({ data, context }): Promise<ApiSuccess<{ keyStatus: 'active'; maskedKey: string }>> => {
      const { provider, apiKey } = data
      const { departmentId } = context

      // TODO: validate the API key against the provider before saving

      const encryptedApiKey = encrypt(apiKey)
      await upsertProviderKey(departmentId, { provider, encryptedApiKey, keyStatus: 'pending' })

      return ok({ keyStatus: 'active', maskedKey: maskKey(apiKey) })
    },
  )
