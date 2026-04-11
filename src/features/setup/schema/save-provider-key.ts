import { PROVIDERS } from '@/lib/constants/enums'
import { z } from 'zod'

export const saveProviderKeySchema = z.object({
  provider: z.enum(PROVIDERS),
  apiKey: z.string().min(1, 'API key is required'),
})

export type SaveProviderKeyInput = z.infer<typeof saveProviderKeySchema>
