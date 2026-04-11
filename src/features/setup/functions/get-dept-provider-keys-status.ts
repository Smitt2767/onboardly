import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getProviderKeysStatus } from '../dal/provider-keys.server'

export const getDeptProviderKeysStatusFn = createServerFn({ method: 'GET' })
  .middleware([requireRoleMiddleware('team_lead'), requireDepartmentMiddleware()])
  .handler(async ({ context }) => {
    const { departmentId } = context
    const { data } = await getProviderKeysStatus(departmentId)

    if (!data) {
      throw AppError.notFound()
    }

    return ok(data)
  })
