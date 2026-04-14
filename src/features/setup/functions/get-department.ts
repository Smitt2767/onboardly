import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export const getDepartmentFn = createServerFn({ method: 'GET' })
  .middleware([
    requireRoleMiddleware('admin', 'team_lead', 'intern'),
    requireDepartmentMiddleware({ withData: true }),
  ])
  .handler(async ({ context }) => {
    return ok(context.department!)
  })
