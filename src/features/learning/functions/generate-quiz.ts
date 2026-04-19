import { inngest } from '@/lib/inngest/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getInternSkillProgress, updateQuizStatus } from '../dal/progress'
import { countQuizAttempts, getActiveQuiz, getLastQuizAttempt } from '../dal/quizzes'
import { generateQuizSchema } from '../schema/generate-quiz'

const MAX_QUIZ_ATTEMPTS = 3

export const generateQuizFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('generateQuiz'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(generateQuizSchema)
  .handler(async ({ data, context }) => {
    const { departmentId, user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    if (progress.quizStatus === 'generating') {
      return ok({ status: 'already_generating' as const })
    }

    if (progress.status === 'completed') {
      return ok({ status: 'already_completed' as const })
    }

    const attemptCount = await countQuizAttempts(user.id, data.skillId)
    if (attemptCount >= MAX_QUIZ_ATTEMPTS) {
      return ok({ error: 'max_attempts_reached' as const })
    }

    const isRetry = attemptCount > 0

    let previousQuizId: string | undefined
    let weakAreas: string[] = []

    if (isRetry) {
      const [prevQuiz, lastAttempt] = await Promise.all([
        getActiveQuiz(user.id, data.skillId),
        getLastQuizAttempt(user.id, data.skillId),
      ])
      previousQuizId = prevQuiz?.id
      weakAreas = lastAttempt?.weakAreas ?? []
    }

    await updateQuizStatus(user.id, data.skillId, { quizStatus: 'generating' })

    await inngest.send({
      name: 'quiz/generate',
      data: {
        skillId: data.skillId,
        internId: user.id,
        departmentId,
        isRetry,
        previousQuizId,
        weakAreas,
      },
    })

    return ok({ ok: true as const })
  })
