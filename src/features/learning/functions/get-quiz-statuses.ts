import { getQuizStatusesForIntern } from '@/features/learning/dal/progress'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export type QuizStatusEntry = {
  skillId: string
  quizStatus: string | null
  status: string
}

export const getQuizStatusesFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getQuizStatuses'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const statuses = await getQuizStatusesForIntern(context.user.id)
    return ok(statuses)
  })
