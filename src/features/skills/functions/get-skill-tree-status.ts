import { getSkillsWithEmbedStatus } from '@/features/skills/dal/skills.server'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export type SkillEmbedStatus = {
  id: string
  name: string
  embedStatus: string
  embedStep: string | null
  createdAt: Date
}

export const getSkillTreeStatusFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getSkillTreeStatus'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<SkillEmbedStatus[]>> => {
    const { departmentId } = context
    const skills = await getSkillsWithEmbedStatus(departmentId)
    return ok(skills)
  })
