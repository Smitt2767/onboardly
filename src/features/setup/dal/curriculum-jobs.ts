import '@tanstack/react-start/server'
import type { DbOrTx } from '@/db/index'
import { db } from '@/db/index'
import { curriculumJobs } from '@/db/schema/curriculum'
import { and, eq } from 'drizzle-orm'

export async function insertCurriculumJob(
  data: { internId: string; cohortId: string },
  tx: DbOrTx = db,
) {
  const [row] = await tx
    .insert(curriculumJobs)
    .values({
      internId: data.internId,
      cohortId: data.cohortId,
      status: 'pending',
      progress: 0,
    })
    .returning({ id: curriculumJobs.id })

  return row
}

export async function getCurriculumJobStatus(internId: string, cohortId: string) {
  return db.query.curriculumJobs.findFirst({
    where: and(eq(curriculumJobs.internId, internId), eq(curriculumJobs.cohortId, cohortId)),
    columns: { id: true, status: true, step: true, progress: true, errorMessage: true },
  })
}

export async function updateCurriculumJobProgress(
  id: string,
  data: {
    status?: 'pending' | 'processing' | 'complete' | 'failed'
    step?: string
    progress?: number
    errorMessage?: string
  },
) {
  await db
    .update(curriculumJobs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(curriculumJobs.id, id))
}
