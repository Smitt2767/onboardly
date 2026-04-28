import { db } from '@/db/index'
import { curriculums, internSkillProgress } from '@/db/schema/curriculum'
import { and, eq } from 'drizzle-orm'

export async function insertCurriculum(data: {
  internId: string
  departmentId: string
  cohortId: string
  outline: unknown
  skillTreeSnapshot: unknown
}) {
  const [row] = await db
    .insert(curriculums)
    .values({
      internId: data.internId,
      departmentId: data.departmentId,
      cohortId: data.cohortId,
      outline: data.outline,
      skillTreeSnapshot: data.skillTreeSnapshot,
      generatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [curriculums.internId, curriculums.cohortId],
      set: {
        outline: data.outline,
        skillTreeSnapshot: data.skillTreeSnapshot,
        generatedAt: new Date(),
      },
    })
    .returning({ id: curriculums.id })

  return row
}

export async function getCurriculumByInternAndCohort(internId: string, cohortId: string) {
  return db.query.curriculums.findFirst({
    where: and(eq(curriculums.internId, internId), eq(curriculums.cohortId, cohortId)),
    columns: { id: true, outline: true, generatedAt: true },
  })
}

export async function insertInternSkillProgressBatch(
  rows: Array<{
    internId: string
    skillId: string
    weekNumber: number
  }>,
) {
  if (rows.length === 0) return

  await db
    .insert(internSkillProgress)
    .values(
      rows.map((r) => ({
        internId: r.internId,
        skillId: r.skillId,
        weekNumber: r.weekNumber,
        status: 'not_started' as const,
        lessonStatus: 'not_generated' as const,
        lessonProgress: 0,
        quizProgress: 0,
        timeSpentMinutes: 0,
        isStuck: false,
      })),
    )
    .onConflictDoNothing()
}
