import { getDepartmentMemberByUserAndDept } from '@/features/cohort/dal/cohorts'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getCurriculumByInternAndCohort } from '../dal/curriculum'

export type CurriculumResult = {
  curriculum: { id: string; outlineJson: string; generatedAt: string } | null
}

export const getCurriculumFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getCurriculum'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<CurriculumResult>> => {
    const { departmentId, user } = context

    const member = await getDepartmentMemberByUserAndDept(user.id, departmentId)
    if (!member) return ok({ curriculum: null })

    const curriculum = await getCurriculumByInternAndCohort(user.id, member.cohortId)
    if (!curriculum) return ok({ curriculum: null })

    return ok({
      curriculum: {
        id: curriculum.id,
        outlineJson: JSON.stringify(curriculum.outline),
        generatedAt: curriculum.generatedAt.toISOString(),
      },
    })
  })
