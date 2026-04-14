import '@tanstack/react-start/server'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { auth } from '@/lib/auth/auth'
import { createServerOnlyFn } from '@tanstack/react-start'

export const getSessionFn = createServerOnlyFn(async (headers: Headers) => {
  return auth.api.getSession({ headers })
})

export const getDepartmentByIdFn = createServerOnlyFn(async (id: string) => {
  return getDepartmentById(id)
})
