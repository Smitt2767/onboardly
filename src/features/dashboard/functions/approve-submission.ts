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

export const approveSubmissionFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('approveSubmission'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ submissionId: z.string().uuid() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ approved: true }>> => {
    const { submissionId } = data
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
      .set({ status: 'approved', reviewedBy: tlId, reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(taskSubmissions.id, submissionId))

    await db
      .update(internSkillProgress)
      .set({ status: 'completed', completedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(internSkillProgress.internId, submission.internId),
          eq(internSkillProgress.skillId, submission.skillId),
        ),
      )

    await insertNotification({
      userId: submission.internId,
      message: `Your submission for "${submission.skill.name}" has been approved!`,
      link: `/learn/skills/${submission.skillId}`,
    })

    return ok({ approved: true })
  })
