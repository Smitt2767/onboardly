import { getDocumentsByDepartment } from '@/features/documents/dal/documents.dal'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export type DocumentStatus = {
  id: string
  name: string
  status: string
  processStep: string | null
  processProgress: number | null
  chunkCount: number | null
  createdAt: Date
}

export const getDocumentsStatusFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getDocumentsStatus'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<DocumentStatus[]>> => {
    const { departmentId } = context
    const docs = await getDocumentsByDepartment(departmentId)
    return ok(docs as DocumentStatus[])
  })
