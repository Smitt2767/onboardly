import { encrypt } from '@/lib/utils/crypto'
import { AppError } from '@/lib/utils/error'
import { requireActiveDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { upsertProviderKey } from '../dal/provider-keys.server'
import { saveProviderKeySchema } from '../schema/save-provider-key'

async function testGoogleKey(apiKey: string): Promise<void> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: { parts: [{ text: 'test' }] } }),
    },
  )
  if (!res.ok) {
    throw AppError.badRequest(
      'Google API key validation failed. Please check your key and try again.',
    )
  }
}

function maskKey(apiKey: string): string {
  if (apiKey.length <= 8) return '****'
  return `${apiKey.slice(0, 4)}...****`
}

export const saveDeptProviderKeyFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveDeptProviderKey'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireActiveDepartmentMiddleware,
  ])
  .inputValidator(saveProviderKeySchema)
  .handler(
    async ({ data, context }): Promise<ApiSuccess<{ keyStatus: 'active'; maskedKey: string }>> => {
      const { provider, apiKey } = data
      const { departmentId } = context

      if (provider === 'google') {
        await testGoogleKey(apiKey)
      } else {
        throw AppError.badRequest('Provider is not supported yet.')
      }

      const encryptedApiKey = encrypt(apiKey)
      await upsertProviderKey({ departmentId, provider, encryptedApiKey })

      return ok({ keyStatus: 'active', maskedKey: maskKey(apiKey) })
    },
  )
