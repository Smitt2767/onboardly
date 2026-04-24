import { getDepartmentById } from '@/features/setup/dal/departments'
import { auth } from '@/lib/auth/auth'
import { redirect } from '@tanstack/react-router'
import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

export const getSessionFn = createServerOnlyFn(async (headers: Headers) => {
  return auth.api.getSession({ headers })
})

export const getDepartmentByIdFn = createServerOnlyFn(async (id: string) => {
  return getDepartmentById(id)
})

/** Call inside a route's `beforeLoad` to require an authenticated session. */
export const protectRoute = createServerFn({ method: 'GET' }).handler(async () => {
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })

  if (!session) {
    throw redirect({ to: '/login' })
  }

  return { session, user: session.user }
})

/** Call inside a public route's `beforeLoad` to redirect authenticated users to dashboard. */
export const publicOnlyRoute = createServerFn({ method: 'GET' }).handler(async () => {
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })

  if (session) {
    throw redirect({ to: '/dashboard' })
  }
})
