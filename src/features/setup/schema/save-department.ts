import { DEPARTMENT_TYPES, EMBEDDING_MODELS, GENERATION_MODELS } from '@/lib/constants/enums'
import { z } from 'zod'

export const saveDepartmentSchema = z.object({
  name: z.string().min(1, 'Department name is required.').max(100).optional(),
  type: z.enum(DEPARTMENT_TYPES).optional(),
  description: z.string().optional(),
  generationModel: z.enum(GENERATION_MODELS).optional(),
  embeddingModel: z.enum(EMBEDDING_MODELS).optional(),
})

export type SaveDepartmentInput = z.infer<typeof saveDepartmentSchema>
