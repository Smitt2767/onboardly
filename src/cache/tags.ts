import { generateCacheTag } from './helpers'

export const CacheTags = {
  department: {
    all: () => generateCacheTag('department'),
    byId: (departmentId: string) => generateCacheTag('department', departmentId),
  },
} as const
