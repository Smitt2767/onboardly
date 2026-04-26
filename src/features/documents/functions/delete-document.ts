import { deleteDocumentById, getDocumentById } from '@/features/documents/dal/documents.dal'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const deleteDocumentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('deleteKnowledgeDocument'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ documentId: z.string().uuid() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<null>> => {
    const { documentId } = data
    const { departmentId } = context

    const document = await getDocumentById(documentId)
    if (!document) throw AppError.notFound('Document not found')
    if (document.departmentId !== departmentId) throw AppError.forbidden('Access denied')

    await deleteDocumentById(documentId, departmentId)
    return ok(null)
  })
