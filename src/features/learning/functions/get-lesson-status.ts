import { getLessonStatusesForIntern } from '@/features/learning/dal/progress'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export type LessonStatusEntry = {
  skillId: string
  lessonStatus: string
}

export const getLessonStatusFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getLessonStatus'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const statuses = await getLessonStatusesForIntern(context.user.id)
    return ok(statuses)
  })
