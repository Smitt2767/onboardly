import { getSkillById } from '@/features/skills/dal/skills'
import { insertNotification } from '@/lib/dal/notifications'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getInternSkillProgress, updateProgressStatus } from '../dal/progress'
import { markSelfCompleteSchema } from '../schema/mark-self-complete'

export const markSelfCompleteFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('markSelfComplete'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(markSelfCompleteSchema)
  .handler(async ({ data, context }) => {
    const { user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    if (progress.status === 'completed') {
      throw AppError.badRequest('Skill already completed.')
    }

    const skill = await getSkillById(data.skillId)
    if (!skill) throw AppError.notFound('Skill not found.')

    if (skill.completionType !== 'self_mark') {
      throw AppError.badRequest('This skill cannot be self-marked as complete.')
    }

    await updateProgressStatus(user.id, data.skillId, {
      status: 'completed',
      completedAt: new Date(),
    })

    await insertNotification({
      userId: user.id,
      message: `You marked "${skill.name}" as complete. Great work!`,
      link: `/learn/skills/${data.skillId}`,
    })

    return ok({ completed: true })
  })
