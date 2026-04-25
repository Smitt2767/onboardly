import { z } from 'zod'

export const savePersonalNoteSchema = z.object({
  skillId: z.string().uuid(),
  content: z.string(),
  isShared: z.boolean(),
})
