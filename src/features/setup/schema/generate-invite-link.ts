import { z } from 'zod'

export const generateInviteLinkSchema = z.object({
  maxUses: z.number().int().min(1).max(100).optional(),
  expiresAt: z.coerce.date().optional(),
})

export type GenerateInviteLinkInput = z.infer<typeof generateInviteLinkSchema>
