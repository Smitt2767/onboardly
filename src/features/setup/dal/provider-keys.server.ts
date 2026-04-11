import { db } from '@/db/index.server'
import { departmentProviderKeys } from '@/db/schema/departments'
import type { Provider } from '@/lib/constants/enums'
import { and, eq } from 'drizzle-orm'

export async function upsertProviderKey(data: {
  departmentId: string
  provider: Provider
  encryptedApiKey: string
}) {
  const [row] = await db
    .insert(departmentProviderKeys)
    .values({
      departmentId: data.departmentId,
      provider: data.provider,
      encryptedApiKey: data.encryptedApiKey,
      keyStatus: 'active',
      keyLastVerifiedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [departmentProviderKeys.departmentId, departmentProviderKeys.provider],
      set: {
        encryptedApiKey: data.encryptedApiKey,
        keyStatus: 'active',
        keyLastVerifiedAt: new Date(),
        updatedAt: new Date(),
      },
    })
    .returning()

  return row
}

export async function getProviderKeysByDepartment(departmentId: string) {
  return db.query.departmentProviderKeys.findMany({
    where: eq(departmentProviderKeys.departmentId, departmentId),
  })
}

export async function getProviderKey(departmentId: string, provider: Provider) {
  return db.query.departmentProviderKeys.findFirst({
    where: and(
      eq(departmentProviderKeys.departmentId, departmentId),
      eq(departmentProviderKeys.provider, provider),
    ),
  })
}
