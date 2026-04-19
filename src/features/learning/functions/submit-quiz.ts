import { getSkillById } from '@/features/skills/dal/skills'
import { insertNotification } from '@/lib/dal/notifications'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getInternSkillProgress, updateQuizStatus } from '../dal/progress'
import type { QuizQuestion } from '../dal/quizzes'
import { countQuizAttempts, getActiveQuiz, insertQuizAttempt } from '../dal/quizzes'
import { submitQuizSchema } from '../schema/submit-quiz'

const PASS_THRESHOLD = 70

export const submitQuizFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('submitQuiz'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(submitQuizSchema)
  .handler(async ({ data, context }) => {
    const { user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    if (progress.status === 'completed') {
      throw AppError.badRequest('Skill already completed.')
    }

    const quiz = await getActiveQuiz(user.id, data.skillId)
    if (!quiz || quiz.id !== data.quizId) throw AppError.notFound('Quiz not found.')

    const questions = quiz.questions as unknown as QuizQuestion[]

    if (data.answers.length !== questions.length) {
      throw AppError.badRequest('Answer count does not match question count.')
    }

    // Server-side scoring
    let score = 0
    const weakAreaSet = new Set<string>()

    const feedback = questions.map((q, i) => {
      const correct = data.answers[i] === q.correctIndex
      if (correct) {
        score++
      } else {
        weakAreaSet.add(q.topic)
      }
      return {
        question: q.question,
        yourAnswerText: q.options[data.answers[i]] ?? 'No answer',
        correctAnswerText: q.options[q.correctIndex],
        explanation: q.explanation,
        correct,
      }
    })

    const percentage = Math.round((score / questions.length) * 100)
    const passed = percentage >= PASS_THRESHOLD
    const weakAreas = Array.from(weakAreaSet)

    const attemptCount = await countQuizAttempts(user.id, data.skillId)

    await insertQuizAttempt({
      internId: user.id,
      skillId: data.skillId,
      quizId: data.quizId,
      answers: data.answers,
      score,
      percentage,
      passed,
      attemptNumber: attemptCount + 1,
      weakAreas,
    })

    if (passed) {
      await updateQuizStatus(user.id, data.skillId, {
        quizStatus: 'ready',
        status: 'completed',
        score: percentage,
        completedAt: new Date(),
      })

      const skill = await getSkillById(data.skillId)
      await insertNotification({
        userId: user.id,
        message: `Congratulations! You passed the quiz for "${skill?.name ?? 'your skill'}" with ${percentage}%!`,
        link: `/learn/skills/${data.skillId}`,
      })
    }

    return ok({ passed, score, percentage, weakAreas, feedback })
  })
