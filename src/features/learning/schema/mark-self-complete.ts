import { z } from 'zod'

export const markSelfCompleteSchema = z.object({
  skillId: z.string().uuid(),
})
