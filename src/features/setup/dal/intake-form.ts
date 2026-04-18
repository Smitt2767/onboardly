import type { DbOrTx } from '@/db/index'
import { db } from '@/db/index'
import { internProfiles, intakeFormSchemas } from '@/db/schema/forms'
import '@tanstack/react-start/server'
import { and, eq } from 'drizzle-orm'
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

export async function insertInternProfile(
  data: {
    userId: string
    departmentId: string
    cohortId: string
    schemaId: string
    answers: Record<string, string | string[]>
    timezone?: string
  },
  tx: DbOrTx = db,
) {
  const [row] = await tx
    .insert(internProfiles)
    .values({
      userId: data.userId,
      departmentId: data.departmentId,
      cohortId: data.cohortId,
      schemaId: data.schemaId,
      answers: data.answers,
      timezone: data.timezone ?? 'Asia/Kolkata',
    })
    .returning({ id: internProfiles.id })

  return row
}

export async function getInternProfileByUserAndDept(userId: string, departmentId: string) {
  return db.query.internProfiles.findFirst({
    where: and(eq(internProfiles.userId, userId), eq(internProfiles.departmentId, departmentId)),
  })
}

export async function getInternProfileByCohort(userId: string, cohortId: string) {
  return db.query.internProfiles.findFirst({
    where: and(eq(internProfiles.userId, userId), eq(internProfiles.cohortId, cohortId)),
  })
}

export async function getIntakeFormSchemaById(schemaId: string) {
  return db.query.intakeFormSchemas.findFirst({
    where: eq(intakeFormSchemas.id, schemaId),
  })
}
