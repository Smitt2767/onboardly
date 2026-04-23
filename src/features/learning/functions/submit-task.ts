import { getSkillById } from '@/features/skills/dal/skills'
import { insertNotification } from '@/lib/dal/notifications'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { countTaskSubmissions, insertTaskSubmission } from '../dal/tasks'
import { getInternSkillProgress, updateProgressStatus } from '../dal/progress'
import { submitTaskSchema } from '../schema/submit-task'

export const submitTaskFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('submitTask'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(submitTaskSchema)
  .handler(async ({ data, context }) => {
    const { user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    if (progress.status === 'completed') {
      throw AppError.badRequest('Skill already completed.')
    }

    if (progress.status === 'pending_review') {
      throw AppError.badRequest('Submission already pending review.')
    }

    const skill = await getSkillById(data.skillId)
    if (!skill) throw AppError.notFound('Skill not found.')

    const expectedType = skill.completionType
    if (expectedType !== 'code' && expectedType !== 'written') {
      throw AppError.badRequest('This skill does not use task submission.')
    }

    if (expectedType !== data.submissionType) {
      throw AppError.badRequest(`This skill requires a ${expectedType} submission.`)
    }

    const attemptCount = await countTaskSubmissions(user.id, data.skillId)

    const submission = await insertTaskSubmission({
      internId: user.id,
      skillId: data.skillId,
      submissionType: data.submissionType,
      writtenContent: data.writtenContent ?? '',
      externalLink: data.externalLink,
      repoLink: data.repoLink,
      linkType: data.linkType,
      attemptNumber: attemptCount + 1,
    })

    await updateProgressStatus(user.id, data.skillId, { status: 'pending_review' })

    await insertNotification({
      userId: user.id,
      message: `Your submission for "${skill.name}" is now pending review.`,
      link: `/learn/skills/${data.skillId}`,
    })

    return ok({ submissionId: submission.id, status: 'pending_review' as const })
  })
