import { cacheable } from '@/cache/cachable'
import { CacheKeys } from '@/cache/keys'
import { CacheTags } from '@/cache/tags'
import type { DbOrTx } from '@/db/index'
import { db } from '@/db/index'
import { skillCategories, skillChunks, skills } from '@/db/schema/skills'
import type { SkillEmbedStatus } from '@/lib/constants/enums'
import '@tanstack/react-start/server'
import { eq } from 'drizzle-orm'

export const getSkillTree = cacheable(
  {
    key: CacheKeys.skillTree.byDepartmentId,
    tags: [CacheTags.skillTree.all, CacheTags.skillTree.byDepartmentId],
    ttl: 'oneMinute',
  },
  async (departmentId: string) => {
    return db.query.skillCategories.findMany({
      where: eq(skillCategories.departmentId, departmentId),
      orderBy: (t, { asc }) => asc(t.position),
      with: {
        skills: {
          orderBy: (t, { asc }) => asc(t.position),
        },
      },
    })
  },
)

export async function insertSkillCategory(
  dbOrTx: DbOrTx,
  data: {
    departmentId: string
    name: string
    colour: string
    position: number
  },
) {
  const [category] = await dbOrTx.insert(skillCategories).values(data).returning()

  return category
}

export async function insertSkill(
  dbOrTx: DbOrTx,
  data: {
    categoryId: string
    departmentId: string
    name: string
    description?: string
    estimatedHours: number
    completionType: (typeof skills.completionType.enumValues)[number]
    tlNote?: string
    position: number
  },
) {
  const [skill] = await dbOrTx
    .insert(skills)
    .values({
      categoryId: data.categoryId,
      departmentId: data.departmentId,
      name: data.name,
      description: data.description,
      estimatedHours: String(data.estimatedHours),
      completionType: data.completionType,
      tlNote: data.tlNote,
      position: data.position,
    })
    .returning()
  return skill
}

export async function deleteSkillCategoriesForDepartment(dbOrTx: DbOrTx, departmentId: string) {
  await dbOrTx.delete(skillCategories).where(eq(skillCategories.departmentId, departmentId))
}

export async function getSkillById(skillId: string) {
  return db.query.skills.findFirst({
    where: eq(skills.id, skillId),
  })
}

export async function getSkillsWithEmbedStatus(departmentId: string) {
  return db.query.skills.findMany({
    where: eq(skills.departmentId, departmentId),
    columns: {
      id: true,
      name: true,
      embedStatus: true,
      embedStep: true,
      createdAt: true,
    },
    orderBy: (t, { asc }) => asc(t.createdAt),
  })
}

export async function updateSkillEmbedStatus(
  skillId: string,
  data: { embedStatus: SkillEmbedStatus; embedStep?: string },
) {
  await db
    .update(skills)
    .set({ embedStatus: data.embedStatus, embedStep: data.embedStep ?? null })
    .where(eq(skills.id, skillId))
}

export async function deleteSkillChunksBySkillId(dbOrTx: DbOrTx, skillId: string) {
  await dbOrTx.delete(skillChunks).where(eq(skillChunks.skillId, skillId))
}

export async function insertSkillChunk(
  dbOrTx: DbOrTx,
  data: {
    id: string
    skillId: string
    departmentId: string
    text: string
    embedding: number[]
  },
) {
  await dbOrTx.insert(skillChunks).values({
    id: data.id,
    skillId: data.skillId,
    departmentId: data.departmentId,
    text: data.text,
    embedding: data.embedding,
  })
}
