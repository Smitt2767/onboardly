import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getInternSkillProgress } from '../dal/progress'
import type { ClientQuizQuestion, QuizQuestion } from '../dal/quizzes'
import { getActiveQuiz } from '../dal/quizzes'

const getQuizStatusSchema = z.object({ skillId: z.string().uuid() })

export const getQuizStatusFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getQuizStatus'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(getQuizStatusSchema)
  .handler(async ({ data, context }) => {
    const { user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    const quizStatus = progress.quizStatus ?? 'not_generated'

    if (quizStatus !== 'ready') {
      return ok({ quizStatus, quiz: null })
    }

    const quiz = await getActiveQuiz(user.id, data.skillId)
    if (!quiz) return ok({ quizStatus: 'not_generated' as const, quiz: null })

    // Strip correct answers before sending to client
    const questions = (quiz.questions as unknown as QuizQuestion[]).map(
      ({ correctIndex: _ci, explanation: _ex, ...q }): ClientQuizQuestion => q,
    )

    return ok({ quizStatus: 'ready' as const, quiz: { id: quiz.id, questions } })
  })
