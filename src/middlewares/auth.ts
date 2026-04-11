import { getDepartmentById } from '@/features/setup/dal/departments.server'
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

export function requireDepartmentMiddleware(opts?: { withData?: boolean }) {
  return createMiddleware()
    .middleware([requireAuthMiddleware])
    .server(async ({ next, context }) => {
      const departmentId = context.session.session.activeDepartmentId

      if (!departmentId) {
        throw AppError.badRequest(
          'No active department. Please create or select a department first.',
        )
      }

      let department

      if (opts?.withData) {
        const data = await getDepartmentById(departmentId)

        if (!data.data) {
          throw AppError.notFound('Department not found.')
        }

        department = data.data
      }

      return next({ context: { departmentId, department } })
    })
}
