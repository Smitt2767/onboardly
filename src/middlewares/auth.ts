import { auth } from '@/lib/auth/auth.server'
import { AppError } from '@/lib/utils/error'
import { createMiddleware } from '@tanstack/react-start'

export const requireAuthMiddleware = createMiddleware().server(async ({ next, request }) => {
  const session = await auth.api.getSession({ headers: request.headers })

  if (!session) {
    throw AppError.unauthorized()
  }

  return next({ context: { session, user: session.user } })
})

type UserRole = typeof auth.$Infer.Session.user.role

export function requireRoleMiddleware(...roles: UserRole[]) {
  return createMiddleware()
    .middleware([requireAuthMiddleware])
    .server(async ({ next, context }) => {
      const userRole = context.user.role as UserRole

      if (!roles.includes(userRole)) {
        throw AppError.forbidden()
      }

      return next()
    })
}

export const requireActiveDepartmentMiddleware = createMiddleware()
  .middleware([requireAuthMiddleware])
  .server(async ({ next, context }) => {
    const departmentId = context.session.session.activeDepartmentId

    if (!departmentId) {
      throw AppError.badRequest('No active department. Please create or select a department first.')
    }

    return next({ context: { departmentId } })
  })
