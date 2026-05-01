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
  skillTree: {
    byDepartmentId: (departmentId: string) => generateCacheKey('skill-tree', departmentId),
  },
  intakeFormSchema: {
    byDepartmentId: (departmentId: string) => generateCacheKey('intake-form-schema', departmentId),
  },
  signup: {
    deptByEmail: (email: string) => generateCacheKey('signup', 'dept', email),
  },
  skillTreeGeneration: {
    byDepartmentId: (departmentId: string) =>
      generateCacheKey('skill-tree-generation', departmentId),
  },
} as const
