import { z } from 'zod'

export const generateInviteLinkSchema = z.object({
  expiresAt: z.coerce.date().optional(),
})

export type GenerateInviteLinkInput = z.infer<typeof generateInviteLinkSchema>
