import { db } from '@/db/index.server'
import { departmentProviderKeys } from '@/db/schema/departments'
import type { Provider } from '@/lib/constants/enums'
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
}

export async function getProviderKey(departmentId: string, provider: Provider) {
  return db.query.departmentProviderKeys.findFirst({
    where: and(
      eq(departmentProviderKeys.departmentId, departmentId),
      eq(departmentProviderKeys.provider, provider),
    ),
  })
}
