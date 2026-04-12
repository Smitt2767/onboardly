import { generateCacheTag } from './helpers'

export const CacheTags = {
  department: {
    all: () => generateCacheTag('department'),
    byId: (departmentId: string) => generateCacheTag('department', departmentId),
    providerKeysStatus: (departmentId: string) =>
      generateCacheTag('department', departmentId, 'provider-keys-status'),
  },
} as const
