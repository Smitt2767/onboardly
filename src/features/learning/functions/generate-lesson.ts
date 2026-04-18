import { inngest } from '@/lib/inngest/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { countActiveLessons } from '../dal/lessons'
import { getInternSkillProgress, updateLessonStatus } from '../dal/progress'
import { generateLessonSchema } from '../schema/generate-lesson'

const MAX_REGENERATIONS = 3

export const generateLessonFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('generateLesson'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(generateLessonSchema)
  .handler(async ({ data, context }) => {
    const { departmentId, user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) {
      throw AppError.notFound('Skill not found in your curriculum.')
    }

    const activeCount = await countActiveLessons(user.id, data.skillId)

    if (activeCount >= MAX_REGENERATIONS) {
      return ok({ error: 'max_regenerations_reached' as const })
    }

    const isRegenerate = activeCount > 0

    await updateLessonStatus(user.id, data.skillId, {
      lessonStatus: 'generating',
      status: 'lesson_generating',
    })

    await inngest.send({
      name: 'lesson/generate',
      data: {
        skillId: data.skillId,
        internId: user.id,
        departmentId,
        isRegenerate,
        regenerateNote: data.regenerateNote,
      },
    })

    return ok({ ok: true as const })
  })
