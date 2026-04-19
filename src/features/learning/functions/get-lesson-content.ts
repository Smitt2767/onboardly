import { getActiveLesson } from '@/features/learning/dal/lessons'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const getLessonContentFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getLessonContent'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ skillId: z.string() }))
  .handler(async ({ data, context }) => {
    const lesson = await getActiveLesson(context.user.id, data.skillId)
    if (!lesson) throw AppError.notFound('Lesson not found.')
    return ok({ content: lesson.content })
  })
