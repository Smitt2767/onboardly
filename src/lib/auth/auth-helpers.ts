import '@tanstack/react-start/server'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { auth } from '@/lib/auth/auth'
import { redirect } from '@tanstack/react-router'
import { createServerOnlyFn, getWebRequest } from '@tanstack/react-start'
import { getSessionCookie } from 'better-auth/cookies'

export const getSessionFn = createServerOnlyFn(async (headers: Headers) => {
  return auth.api.getSession({ headers })
})

export const getDepartmentByIdFn = createServerOnlyFn(async (id: string) => {
  return getDepartmentById(id)
})

/** Call inside a route's `beforeLoad` to require an authenticated session. */
export async function protectRoute() {
  const { headers } = getWebRequest()
  const session = await getSessionFn(headers)

  if (!session) {
    throw redirect({ to: '/login' })
  }

  return { session, user: session.user }
}

/** Call inside a public route's `beforeLoad` to redirect authenticated users to dashboard. */
export function publicOnlyRoute() {
  const request = getWebRequest()
  const cookie = getSessionCookie(request)

  if (cookie) {
    throw redirect({ to: '/dashboard' })
  }
}
