import { getDepartmentMemberByUserAndDept } from '@/features/cohort/dal/cohorts'
import { insertCurriculumJob } from '@/features/setup/dal/curriculum-jobs'
import { getInternProfileByUserAndDept } from '@/features/setup/dal/intake-form'
import { inngest } from '@/lib/inngest/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export const triggerCurriculumGenerationFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('triggerCurriculumGeneration'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const { departmentId, user } = context

    const profile = await getInternProfileByUserAndDept(user.id, departmentId)
    if (!profile) throw AppError.badRequest('Submit the intake form first.')

    const member = await getDepartmentMemberByUserAndDept(user.id, departmentId)
    if (!member) throw AppError.badRequest('You are not a member of this department.')

    const job = await insertCurriculumJob({ internId: user.id, cohortId: member.cohortId })

    await inngest.send({
      name: 'curriculum/generate-outline',
      data: { internId: user.id, cohortId: member.cohortId, departmentId },
    })

    return ok({ jobId: job.id })
  })
