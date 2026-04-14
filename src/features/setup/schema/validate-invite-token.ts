import { z } from 'zod'

export const validateInviteTokenSchema = z.object({
  token: z.string().min(1),
})
