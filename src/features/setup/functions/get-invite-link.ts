import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { ok } from '@/types/api'
import { env } from '@/lib/env/client'
import { createServerFn } from '@tanstack/react-start'
import { getInviteTokenByDepartment } from '../dal/invite-tokens'

export const getInviteLinkFn = createServerFn({ method: 'GET' })
  .middleware([requireRoleMiddleware('admin', 'team_lead'), requireDepartmentMiddleware()])
  .handler(async ({ context }) => {
    const { departmentId } = context

    const token = await getInviteTokenByDepartment(departmentId)

    if (!token) {
      return ok({ token: null, inviteUrl: null, expiresAt: null })
    }

    const inviteUrl = new URL(`/join/${token.token}`, env.VITE_APP_URL)

    return ok({
      token: token.token,
      inviteUrl: inviteUrl.href,
      expiresAt: token.expiresAt ?? null,
    })
  })
