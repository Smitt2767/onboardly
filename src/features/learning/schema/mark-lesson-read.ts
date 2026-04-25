import { z } from 'zod'

export const markLessonReadSchema = z.object({
  skillId: z.string().uuid(),
})
