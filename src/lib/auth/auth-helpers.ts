import { getDepartmentById } from '@/features/setup/dal/departments'
import { auth } from '@/lib/auth/auth'
import { ROLES } from '@/lib/constants/enums'
import { redirect } from '@tanstack/react-router'
import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { z } from 'zod'

export const getSessionFn = createServerOnlyFn(async (headers: Headers) => {
  return auth.api.getSession({ headers })
})

export const getDepartmentByIdFn = createServerOnlyFn(async (id: string) => {
  return getDepartmentById(id)
})

const protectRouteSchema = z
  .object({
    allowedRoles: z.array(z.enum(ROLES)).optional(),
  })
  .optional()

/**
 * Call inside a route's `beforeLoad` to require an authenticated session.
 * Pass `allowedRoles` to additionally restrict access by role — redirects to /forbidden if unmatched.
 */
export const protectRoute = createServerFn({ method: 'GET' })
  .inputValidator(protectRouteSchema)
  .handler(async ({ data }) => {
    const headers = getRequestHeaders()
    const session = await auth.api.getSession({ headers })

    if (!session) {
      throw redirect({ to: '/login' })
    }

    if (data?.allowedRoles?.length && !data.allowedRoles.includes(session.user.role)) {
      // @ts-expect-error
      throw redirect({ to: '/forbidden' })
    }

    return { session, user: session.user }
  })

/** Call inside a public route's `beforeLoad` to redirect authenticated users based on their role. */
export const publicOnlyRoute = createServerFn({ method: 'GET' }).handler(async () => {
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })

  if (session) {
    throw redirect({ to: session.user.role === 'team_lead' ? '/dashboard' : '/learn' })
  }
})
