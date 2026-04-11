import {
  DEPARTMENT_TYPES,
  EMBEDDING_MODELS,
  GENERATION_MODELS,
} from '@/lib/constants/enums'
import { z } from 'zod'

export const createDepartmentSchema = z.object({
  name: z.string().min(1, 'Department name is required.').max(100),
  type: z.enum(DEPARTMENT_TYPES),
  description: z.string().optional(),
  generationModel: z.enum(GENERATION_MODELS).optional(),
  embeddingModel: z.enum(EMBEDDING_MODELS).optional(),
})

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>
