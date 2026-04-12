import { PROVIDERS } from '@/lib/constants/enums'
import { z } from 'zod'

export const testProviderKeySchema = z.object({
  provider: z.enum(PROVIDERS),
})

export type TestProviderKeyInput = z.infer<typeof testProviderKeySchema>
