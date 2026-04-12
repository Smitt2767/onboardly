import { generateCacheKey } from './helpers'

export const CacheKeys = {
  department: {
    byId: (departmentId: string) => generateCacheKey('department', departmentId),
    providerKeysStatus: (departmentId: string) =>
      generateCacheKey('department', departmentId, 'provider-keys-status'),
  },
  cohort: {
    activeByDepartmentId: (departmentId: string) =>
      generateCacheKey('cohort', departmentId, 'active'),
  },
} as const
