import {
  countDocumentsByDepartment,
  createDocument,
  getDocumentByHash,
} from '@/features/documents/dal/documents.dal'
import { uploadDocumentSchema } from '@/features/documents/schema/upload-document.schema'
import { getBlobStore } from '@/lib/blobs/client'
import { inngest } from '@/lib/inngest/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { createHash, randomUUID } from 'node:crypto'

const DOCUMENT_LIMIT = 20

export const uploadDocumentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('uploadDocument'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(uploadDocumentSchema)
  .handler(
    async ({
      data,
      context,
    }): Promise<ApiSuccess<{ documentId: string; name: string; status: 'pending' }>> => {
      const { fileName, mimeType, fileBase64 } = data
      const { departmentId } = context

      // Decode base64 → Buffer
      const buffer = Buffer.from(fileBase64, 'base64')
      if (buffer.length === 0) {
        throw AppError.badRequest('File appears to be empty. Check the contents and try again.')
      }

      // SHA-256 dedup check
      const fileHash = createHash('sha256').update(buffer).digest('hex')
      const existing = await getDocumentByHash(departmentId, fileHash)
      if (existing) {
        return ok({ documentId: existing.id, name: existing.name, status: 'pending' as const })
      }

      // 20-file limit
      const docCount = await countDocumentsByDepartment(departmentId)
      if (docCount >= DOCUMENT_LIMIT) {
        throw AppError.badRequest(
          'You have reached the file limit. Remove a file to upload a new one.',
        )
      }

      // Upload to Netlify Blobs
      const documentId = randomUUID()
      const blobKey = `documents/${departmentId}/${documentId}`
      const store = getBlobStore('documents')
      await store.set(
        blobKey,
        buffer.buffer.slice(
          buffer.byteOffset,
          buffer.byteOffset + buffer.byteLength,
        ) as ArrayBuffer,
      )

      // Create DB row
      await createDocument({
        id: documentId,
        departmentId,
        name: fileName,
        fileUrl: blobKey,
        fileHash,
        mimeType,
      })

      // Trigger Inngest processing job
      await inngest.send({
        name: 'document/process',
        data: { documentId, departmentId },
      })

      return ok({ documentId, name: fileName, status: 'pending' as const })
    },
  )
