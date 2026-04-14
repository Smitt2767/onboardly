import '@tanstack/react-start/server'
import { cacheable } from '@/cache/cachable'
import { Cache } from '@/cache/cache'
import { CacheKeys } from '@/cache/keys'
import { CacheTags } from '@/cache/tags'
import { db } from '@/db/index'
import { departmentProviderKeys } from '@/db/schema/departments'
import { getDepartmentById } from '@/features/setup/dal/departments'
import type { KeyStatus, Provider } from '@/lib/constants/enums'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { decrypt } from '@/lib/utils/crypto'
import { maskKey } from '@/lib/utils/mask-key'
import { and, eq } from 'drizzle-orm'

type UpsertProviderKeyData = Pick<
  typeof departmentProviderKeys.$inferInsert,
  'provider' | 'encryptedApiKey' | 'keyStatus'
>

export async function upsertProviderKey(departmentId: string, data: UpsertProviderKeyData) {
  const [row] = await db
    .insert(departmentProviderKeys)
    .values({
      departmentId,
      provider: data.provider,
      encryptedApiKey: data.encryptedApiKey,
      keyStatus: data.keyStatus,
    })
    .onConflictDoUpdate({
      target: [departmentProviderKeys.departmentId, departmentProviderKeys.provider],
      set: {
        encryptedApiKey: data.encryptedApiKey,
        keyStatus: data.keyStatus,
        updatedAt: new Date(),
      },
    })
    .returning()

  await Cache.invalidateByTag(CacheTags.department.byId(departmentId))
  await Cache.invalidateByTag(CacheTags.department.all())

  return row
}

export async function updateProviderKeyStatus(
  departmentId: string,
  provider: Provider,
  keyStatus: KeyStatus,
) {
  const [row] = await db
    .update(departmentProviderKeys)
    .set({ keyStatus, keyLastVerifiedAt: new Date() })
    .where(
      and(
        eq(departmentProviderKeys.departmentId, departmentId),
        eq(departmentProviderKeys.provider, provider),
      ),
    )
    .returning()

  await Cache.invalidateByTag(CacheTags.department.providerKeysStatus(departmentId))

  return row
}

export async function getProviderKeysByDepartment(departmentId: string) {
  return db.query.departmentProviderKeys.findMany({
    where: eq(departmentProviderKeys.departmentId, departmentId),
  })
}

export async function deleteProviderKeysByDepartment(departmentId: string) {
  await db
    .delete(departmentProviderKeys)
    .where(eq(departmentProviderKeys.departmentId, departmentId))

  await Cache.invalidateByTag(CacheTags.department.byId(departmentId))
  await Cache.invalidateByTag(CacheTags.department.all())
}

export const getProviderKeysStatus = cacheable(
  {
    key: CacheKeys.department.providerKeysStatus,
    tags: [CacheTags.department.byId, CacheTags.department.providerKeysStatus],
    ttl: 'fiveMinutes',
  },
  async (departmentId: string) => {
    const [dept, keys] = await Promise.all([
      getDepartmentById(departmentId),
      db.query.departmentProviderKeys.findMany({
        where: eq(departmentProviderKeys.departmentId, departmentId),
      }),
    ])

    const department = dept.data
    if (!department) return null

    const { generationModel, embeddingModel } = department

    const requiredProviders = Array.from(
      new Set([...MODEL_PROVIDER_MAP[generationModel], ...MODEL_PROVIDER_MAP[embeddingModel]]),
    )

    const providerStatuses = Object.fromEntries(
      keys.map((k) => {
        const plainKey = decrypt(k.encryptedApiKey)
        return [
          k.provider,
          {
            maskedKey: maskKey(plainKey),
            keyStatus: k.keyStatus,
            keyLastVerifiedAt: k.keyLastVerifiedAt,
          },
        ]
      }),
    ) as Record<Provider, { maskedKey: string; keyStatus: string; keyLastVerifiedAt: Date | null }>

    return {
      generationModel,
      embeddingModel,
      requiredProviders,
      providerStatuses,
    }
  },
)

export async function getProviderKey(departmentId: string, provider: Provider) {
  return db.query.departmentProviderKeys.findFirst({
    where: and(
      eq(departmentProviderKeys.departmentId, departmentId),
      eq(departmentProviderKeys.provider, provider),
    ),
  })
}
