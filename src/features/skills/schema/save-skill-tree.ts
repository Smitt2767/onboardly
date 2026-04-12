import { COMPLETION_TYPES } from '@/lib/constants/enums'
import { z } from 'zod'

const skillSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  estimatedHours: z.number().positive().max(100),
  completionType: z.enum(COMPLETION_TYPES),
  tlNote: z.string().max(2000).optional(),
  position: z.number().int().nonnegative(),
})

const categorySchema = z.object({
  name: z.string().min(1).max(100),
  colour: z.string().max(20),
  position: z.number().int().nonnegative(),
  skills: z.array(skillSchema),
})

export const saveSkillTreeSchema = z.object({
  categories: z.array(categorySchema).min(1),
})

export type SaveSkillTreeInput = z.infer<typeof saveSkillTreeSchema>
