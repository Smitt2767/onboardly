import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import type { LessonStatus, SkillProgressStatus } from '@/lib/constants/enums'
import { and, eq } from 'drizzle-orm'

export async function getLessonStatusesForIntern(
  internId: string,
): Promise<Array<{ skillId: string; lessonStatus: string }>> {
  const rows = await db.query.internSkillProgress.findMany({
    where: eq(internSkillProgress.internId, internId),
    columns: { skillId: true, lessonStatus: true },
  })

  return rows.map((r) => ({ skillId: r.skillId, lessonStatus: r.lessonStatus }))
}

export async function getQuizStatusesForIntern(
  internId: string,
): Promise<Array<{ skillId: string; quizStatus: string | null; status: string }>> {
  const rows = await db.query.internSkillProgress.findMany({
    where: eq(internSkillProgress.internId, internId),
    columns: { skillId: true, quizStatus: true, status: true },
  })

  return rows.map((r) => ({ skillId: r.skillId, quizStatus: r.quizStatus, status: r.status }))
}

export async function getInternSkillProgress(internId: string, skillId: string) {
  return db.query.internSkillProgress.findFirst({
    where: and(
      eq(internSkillProgress.internId, internId),
      eq(internSkillProgress.skillId, skillId),
    ),
  })
}

export async function updateLessonStatus(
  internId: string,
  skillId: string,
  data: {
    lessonStatus: LessonStatus
    status?: SkillProgressStatus
  },
) {
  await db
    .update(internSkillProgress)
    .set({
      lessonStatus: data.lessonStatus,
      ...(data.status ? { status: data.status } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(eq(internSkillProgress.internId, internId), eq(internSkillProgress.skillId, skillId)),
    )
}

export async function updateProgressStatus(
  internId: string,
  skillId: string,
  data: {
    status: SkillProgressStatus
    completedAt?: Date
  },
) {
  await db
    .update(internSkillProgress)
    .set({
      status: data.status,
      ...(data.completedAt ? { completedAt: data.completedAt } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(eq(internSkillProgress.internId, internId), eq(internSkillProgress.skillId, skillId)),
    )
}

export async function updateQuizStatus(
  internId: string,
  skillId: string,
  data: {
    quizStatus: LessonStatus
    status?: SkillProgressStatus
    score?: number
    completedAt?: Date
  },
) {
  await db
    .update(internSkillProgress)
    .set({
      quizStatus: data.quizStatus,
      ...(data.status ? { status: data.status } : {}),
      ...(data.score !== undefined ? { score: data.score } : {}),
      ...(data.completedAt ? { completedAt: data.completedAt } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(eq(internSkillProgress.internId, internId), eq(internSkillProgress.skillId, skillId)),
    )
}
