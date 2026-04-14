import "@tanstack/react-start/server"
import { cacheable } from '@/cache/cachable'
import { Cache } from '@/cache/cache'
import { CacheKeys } from '@/cache/keys'
import { CacheTags } from '@/cache/tags'
import { db  } from '@/db/index'
import type {DbOrTx} from '@/db/index';
import { departments } from '@/db/schema/departments'
import { eq } from 'drizzle-orm'
import type { CreateDepartmentInput } from '../schema/create-department'
import type { SaveDepartmentInput } from '../schema/save-department'

export async function insertDepartment(
  data: CreateDepartmentInput & { tlId: string },
  tx: DbOrTx = db,
) {
  const [department] = await tx
    .insert(departments)
    .values({
      name: data.name,
      type: data.type,
      description: data.description,
      tlId: data.tlId,
      generationModel: data.generationModel,
      embeddingModel: data.embeddingModel,
    })
    .returning()

  await Cache.invalidateByTag(CacheTags.department.all())

  return department
}

export async function updateDepartment(id: string, data: SaveDepartmentInput) {
  const [department] = await db
    .update(departments)
    .set(data)
    .where(eq(departments.id, id))
    .returning()

  await Cache.invalidateByTag(CacheTags.department.byId(id))
  await Cache.invalidateByTag(CacheTags.department.all())

  return department
}

export const getDepartmentById = cacheable(
  {
    key: CacheKeys.department.byId,
    tags: [CacheTags.department.all, CacheTags.department.byId],
    ttl: 'oneHour',
  },
  async (id: string) => {
    return db.query.departments.findFirst({
      where: eq(departments.id, id),
    })
  },
)
