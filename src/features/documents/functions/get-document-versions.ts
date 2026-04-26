import { getDocumentVersionsByName } from '@/features/documents/dal/documents.dal'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export type DocumentVersion = {
  id: string
  version: number
  chunkCount: number | null
  name: string
  uploadedAt: Date
}

export const getDocumentVersionsFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('getDocumentVersions'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ name: z.string().min(1) }))
  .handler(async ({ data, context }): Promise<ApiSuccess<DocumentVersion[]>> => {
    const { name } = data
    const { departmentId } = context

    const versions = await getDocumentVersionsByName(departmentId, name)
    return ok(
      versions.map((v) => ({
        id: v.id,
        version: v.version,
        chunkCount: v.chunkCount,
        name: v.name,
        uploadedAt: v.createdAt,
      })),
    )
  })
