import { cacheable } from '@/cache/cachable'
import { Cache } from '@/cache/cache'
import { CacheKeys } from '@/cache/keys'
import { CacheTags } from '@/cache/tags'
import type { DbOrTx } from '@/db/index'
import { db } from '@/db/index'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import '@tanstack/react-start/server'
import { and, eq, ne } from 'drizzle-orm'

export async function insertCohort(data: { departmentId: string; name: string }, tx: DbOrTx = db) {
  await tx
    .update(cohorts)
    .set({ status: 'archived' })
    .where(and(eq(cohorts.departmentId, data.departmentId), ne(cohorts.status, 'archived')))

  const [cohort] = await tx
    .insert(cohorts)
    .values({
      departmentId: data.departmentId,
      name: data.name,
      status: 'active',
    })
    .returning()

  await Cache.invalidateByTag(CacheTags.cohort.byDepartmentId(data.departmentId))
  await Cache.invalidateByTag(CacheTags.cohort.all())

  return cohort
}

export async function insertDepartmentMember(
  data: { userId: string; departmentId: string; cohortId: string },
  tx: DbOrTx = db,
) {
  const [member] = await tx
    .insert(departmentMembers)
    .values({
      userId: data.userId,
      departmentId: data.departmentId,
      cohortId: data.cohortId,
    })
    .returning()

  return member
}

export async function getDepartmentMemberByUserAndDept(userId: string, departmentId: string) {
  return db.query.departmentMembers.findFirst({
    where: and(
      eq(departmentMembers.userId, userId),
      eq(departmentMembers.departmentId, departmentId),
    ),
  })
}

export const getActiveCohortByDepartmentId = cacheable(
  {
    key: CacheKeys.cohort.activeByDepartmentId,
    tags: [CacheTags.cohort.all, CacheTags.cohort.byDepartmentId],
    ttl: 'oneHour',
  },
  async (departmentId: string) => {
    return db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })
  },
)
