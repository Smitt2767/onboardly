import { z } from 'zod'

export const generateQuizSchema = z.object({
  skillId: z.string().uuid(),
})
