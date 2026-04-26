import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import { taskSubmissions } from '@/db/schema/learning'
import { AppError } from '@/lib/utils/error'
import { insertNotification } from '@/lib/dal/notifications'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export const requestChangesSubmissionFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('requestChangesSubmission'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(
    z.object({ submissionId: z.string().uuid(), feedbackNote: z.string().min(1) }),
  )
  .handler(async ({ data, context }): Promise<ApiSuccess<{ changesRequested: true }>> => {
    const { submissionId, feedbackNote } = data
    const tlId = context.user.id

    const submission = await db.query.taskSubmissions.findFirst({
      where: eq(taskSubmissions.id, submissionId),
      with: { skill: { columns: { name: true } } },
    })

    if (!submission) throw AppError.notFound('Submission not found.')
    if (submission.status !== 'pending_review') {
      throw AppError.badRequest('Submission is not pending review.')
    }

    await db
      .update(taskSubmissions)
      .set({
        status: 'changes_requested',
        tlFeedback: feedbackNote,
        reviewedBy: tlId,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(taskSubmissions.id, submissionId))

    await db
      .update(internSkillProgress)
      .set({ status: 'in_progress', updatedAt: new Date() })
      .where(
        and(
          eq(internSkillProgress.internId, submission.internId),
          eq(internSkillProgress.skillId, submission.skillId),
        ),
      )

    await insertNotification({
      userId: submission.internId,
      message: `Changes were requested on your submission for "${submission.skill.name}".`,
      link: `/learn/skills/${submission.skillId}`,
    })

    return ok({ changesRequested: true })
  })
