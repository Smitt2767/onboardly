import { getDocumentsForDashboard } from '@/features/documents/dal/documents.dal'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'

export type KnowledgeDocument = {
  id: string
  name: string
  status: string
  processStep: string | null
  processProgress: number | null
  chunkCount: number | null
  version: number
  createdAt: Date
  updatedAt: Date
}

export const getKnowledgeDocumentsFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getKnowledgeDocuments'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<KnowledgeDocument[]>> => {
    const { departmentId } = context
    const docs = await getDocumentsForDashboard(departmentId)
    return ok(docs as KnowledgeDocument[])
  })
