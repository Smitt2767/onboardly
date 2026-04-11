import { generateCacheKey } from './helpers'

export const CacheKeys = {
  department: {
    byId: (departmentId: string) => generateCacheKey('department', departmentId),
  },
} as const
