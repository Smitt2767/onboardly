import { getDepartmentById } from '@/features/setup/dal/departments.server'
import { auth } from '@/lib/auth/auth.server'
import { createServerOnlyFn } from '@tanstack/react-start'

export const getSessionFn = createServerOnlyFn(async (headers: Headers) => {
  return auth.api.getSession({ headers })
})

export const getDepartmentByIdFn = createServerOnlyFn(async (id: string) => {
  return getDepartmentById(id)
})
