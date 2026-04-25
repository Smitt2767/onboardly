import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import { lessons, quizAttempts, taskSubmissions } from '@/db/schema/learning'
import { skillCategories, skills } from '@/db/schema/skills'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, count, desc, eq } from 'drizzle-orm'
import { z } from 'zod'

export const getSkillDetailFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getSkillDetail'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ skillId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { user } = context

    const [skillRow] = await db
      .select({
        id: skills.id,
        name: skills.name,
        description: skills.description,
        completionType: skills.completionType,
        tlNote: skills.tlNote,
        estimatedHours: skills.estimatedHours,
        categoryName: skillCategories.name,
        categoryColour: skillCategories.colour,
      })
      .from(skills)
      .innerJoin(skillCategories, eq(skills.categoryId, skillCategories.id))
      .where(eq(skills.id, data.skillId))

    if (!skillRow) throw AppError.notFound('Skill not found.')

    const progress = await db.query.internSkillProgress.findFirst({
      where: and(
        eq(internSkillProgress.internId, user.id),
        eq(internSkillProgress.skillId, data.skillId),
      ),
      columns: {
        status: true,
        lessonStatus: true,
        quizStatus: true,
        lessonReadAt: true,
        score: true,
        completedAt: true,
        weekNumber: true,
      },
    })

    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    const latestSubmission = await db.query.taskSubmissions.findFirst({
      where: and(
        eq(taskSubmissions.internId, user.id),
        eq(taskSubmissions.skillId, data.skillId),
      ),
      orderBy: [desc(taskSubmissions.submittedAt)],
    })

    const [attemptRow] = await db
      .select({ count: count() })
      .from(quizAttempts)
      .where(
        and(eq(quizAttempts.internId, user.id), eq(quizAttempts.skillId, data.skillId)),
      )

    const lessonRow = await db.query.lessons.findFirst({
      where: and(eq(lessons.internId, user.id), eq(lessons.skillId, data.skillId)),
      columns: { version: true },
      orderBy: [desc(lessons.generatedAt)],
    })

    return ok({
      skill: {
        id: skillRow.id,
        name: skillRow.name,
        description: skillRow.description,
        completionType: skillRow.completionType,
        tlNote: skillRow.tlNote,
        estimatedHours: skillRow.estimatedHours,
        category: {
          name: skillRow.categoryName,
          colour: skillRow.categoryColour,
        },
      },
      progress: {
        status: progress.status,
        lessonStatus: progress.lessonStatus,
        quizStatus: progress.quizStatus,
        lessonReadAt: progress.lessonReadAt?.toISOString() ?? null,
        score: progress.score,
        completedAt: progress.completedAt?.toISOString() ?? null,
        weekNumber: progress.weekNumber,
      },
      latestSubmission: latestSubmission
        ? {
            id: latestSubmission.id,
            submissionType: latestSubmission.submissionType,
            writtenContent: latestSubmission.writtenContent,
            externalLink: latestSubmission.externalLink,
            repoLink: latestSubmission.repoLink,
            attemptNumber: latestSubmission.attemptNumber,
            status: latestSubmission.status,
            tlFeedback: latestSubmission.tlFeedback,
            submittedAt: latestSubmission.submittedAt.toISOString(),
          }
        : null,
      quizAttemptCount: attemptRow?.count ?? 0,
      lessonVersion: lessonRow?.version ?? 0,
    })
  })
