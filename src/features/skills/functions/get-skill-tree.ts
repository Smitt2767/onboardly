import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getSkillTree } from '../dal/skills.server'

export const getSkillTreeFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getSkillTree'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }) => {
    const { data: tree } = await getSkillTree(context.departmentId)
    return ok(tree)
  })
