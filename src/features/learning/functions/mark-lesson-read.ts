import { db } from '@/db/index'
import { internSkillProgress } from '@/db/schema/curriculum'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { getInternSkillProgress } from '../dal/progress'
import { markLessonReadSchema } from '../schema/mark-lesson-read'

const ALREADY_PROGRESSED = ['in_progress', 'pending_review', 'completed', 'stuck', 'overridden']

export const markLessonReadFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('markLessonRead'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(markLessonReadSchema)
  .handler(async ({ data, context }) => {
    const { user } = context

    const progress = await getInternSkillProgress(user.id, data.skillId)
    if (!progress) throw AppError.notFound('Skill not found in your curriculum.')

    if (progress.lessonReadAt) return ok({ ok: true })

    const newStatus = ALREADY_PROGRESSED.includes(progress.status) ? undefined : 'in_progress'

    await db
      .update(internSkillProgress)
      .set({
        lessonReadAt: new Date(),
        ...(newStatus ? { status: newStatus as typeof internSkillProgress.$inferSelect.status } : {}),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(internSkillProgress.internId, user.id),
          eq(internSkillProgress.skillId, data.skillId),
        ),
      )

    return ok({ ok: true })
  })
