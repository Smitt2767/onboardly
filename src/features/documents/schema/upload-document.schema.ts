import { z } from 'zod'

export const uploadDocumentSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.enum(['text/markdown', 'text/plain']),
  fileBase64: z.string().min(1),
})

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>
