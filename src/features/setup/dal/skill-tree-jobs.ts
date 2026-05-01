import { db } from '@/db/index'
import { skillTreeGenerationJobs } from '@/db/schema/curriculum'
import { desc, eq } from 'drizzle-orm'

export async function insertSkillTreeGenerationJob(data: { departmentId: string; prompt: string }) {
  const [row] = await db
    .insert(skillTreeGenerationJobs)
    .values({
      departmentId: data.departmentId,
      prompt: data.prompt,
      status: 'pending',
      progress: 0,
    })
    .returning({ id: skillTreeGenerationJobs.id })

  return row
}

export async function getSkillTreeGenerationJobById(id: string) {
  return db.query.skillTreeGenerationJobs.findFirst({
    where: eq(skillTreeGenerationJobs.id, id),
    columns: {
      id: true,
      departmentId: true,
      status: true,
      step: true,
      progress: true,
      prompt: true,
      errorMessage: true,
    },
  })
}

export async function getLatestSkillTreeGenerationJob(departmentId: string) {
  return db.query.skillTreeGenerationJobs.findFirst({
    where: eq(skillTreeGenerationJobs.departmentId, departmentId),
    orderBy: desc(skillTreeGenerationJobs.createdAt),
    columns: {
      id: true,
      departmentId: true,
      status: true,
      step: true,
      progress: true,
      prompt: true,
      errorMessage: true,
    },
  })
}

export async function updateSkillTreeGenerationJob(
  id: string,
  data: {
    status?: 'pending' | 'processing' | 'complete' | 'failed'
    step?: string
    progress?: number
    errorMessage?: string
  },
) {
  await db
    .update(skillTreeGenerationJobs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(skillTreeGenerationJobs.id, id))
}
