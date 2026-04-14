import { db } from '@/db/index'
import { intakeFormSchemas } from '@/db/schema/forms'
import '@tanstack/react-start/server'
import { eq } from 'drizzle-orm'
import { cacheable } from '@/cache/cachable'
import { Cache } from '@/cache/cache'
import { CacheKeys } from '@/cache/keys'
import { CacheTags } from '@/cache/tags'
import type { IntakeField } from '../schema/save-intake-form-schema'

export async function upsertIntakeFormSchema(departmentId: string, fields: IntakeField[]) {
  const [row] = await db
    .insert(intakeFormSchemas)
    .values({ departmentId, fields })
    .onConflictDoUpdate({
      target: intakeFormSchemas.departmentId,
      set: { fields, updatedAt: new Date() },
    })
    .returning({ id: intakeFormSchemas.id })

  await Cache.invalidateByTag(CacheTags.intakeFormSchema.byDepartmentId(departmentId))

  return row
}

export const getIntakeFormSchemaByDepartment = cacheable(
  {
    key: CacheKeys.intakeFormSchema.byDepartmentId,
    tags: [CacheTags.intakeFormSchema.byDepartmentId],
    ttl: 'oneDay',
  },
  async (departmentId: string) => {
    return db.query.intakeFormSchemas.findFirst({
      where: eq(intakeFormSchemas.departmentId, departmentId),
    })
  },
)
