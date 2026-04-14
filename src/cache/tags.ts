import { generateCacheTag } from './helpers'

export const CacheTags = {
  department: {
    all: () => generateCacheTag('department'),
    byId: (departmentId: string) => generateCacheTag('department', departmentId),
    providerKeysStatus: (departmentId: string) =>
      generateCacheTag('department', departmentId, 'provider-keys-status'),
  },
  cohort: {
    all: () => generateCacheTag('cohort'),
    byDepartmentId: (departmentId: string) => generateCacheTag('cohort', departmentId),
  },
  skillTree: {
    all: () => generateCacheTag('skill-tree'),
    byDepartmentId: (departmentId: string) => generateCacheTag('skill-tree', departmentId),
  },
  intakeFormSchema: {
    byDepartmentId: (departmentId: string) =>
      generateCacheTag('intake-form-schema', departmentId),
  },
} as const
