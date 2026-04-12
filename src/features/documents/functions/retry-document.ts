import {
  deleteDocumentChunks,
  getDocumentById,
  updateDocumentProgress,
} from '@/features/documents/dal/documents.dal'
import { inngest } from '@/lib/inngest/client.server'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const retryDocumentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('uploadDocument'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ documentId: z.string().uuid() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ documentId: string }>> => {
    const { documentId } = data
    const { departmentId } = context

    const document = await getDocumentById(documentId)
    if (!document) throw AppError.notFound('Document not found')
    if (document.departmentId !== departmentId) throw AppError.forbidden('Access denied')
    if (document.status !== 'failed')
      throw AppError.badRequest('Only failed documents can be retried')

    await deleteDocumentChunks(documentId)

    await updateDocumentProgress(documentId, {
      status: 'pending',
      processStep: 'Queued for retry',
      processProgress: 0,
      chunkCount: 0,
    })

    await inngest.send({
      name: 'document/process',
      data: { documentId, departmentId },
    })

    return ok({ documentId })
  })
