import { getDepartmentMemberByUserAndDept } from '@/features/cohort/dal/cohorts'
import { getCurriculumJobStatus } from '@/features/setup/dal/curriculum-jobs'
import { getInternProfileByUserAndDept } from '@/features/setup/dal/intake-form'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export const getCurriculumJobStatusFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getCurriculumJobStatus'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const { departmentId, user } = context

    const profile = await getInternProfileByUserAndDept(user.id, departmentId)
    if (!profile) return ok({ submitted: false, job: null })

    const member = await getDepartmentMemberByUserAndDept(user.id, departmentId)
    if (!member) return ok({ submitted: true, job: null })

    const job = await getCurriculumJobStatus(user.id, member.cohortId)
    return ok({ submitted: true, job: job ?? null })
  })
