import { z } from 'zod'

export const submitQuizSchema = z.object({
  skillId: z.string().uuid(),
  quizId: z.string().uuid(),
  answers: z.array(z.number().int().min(0).max(3)).length(10),
})
