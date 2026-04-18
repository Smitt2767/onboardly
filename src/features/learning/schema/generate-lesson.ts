import { z } from 'zod'

export const generateLessonSchema = z.object({
  skillId: z.string().uuid(),
  regenerateNote: z.string().max(500).optional(),
})
