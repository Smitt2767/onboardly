import type { Provider } from '@/lib/constants/enums'
import { GoogleAIProvider } from './providers/google'
import type { IAIProvider } from './types'

export function createAIProvider(provider: Provider, apiKey: string): IAIProvider {
  switch (provider) {
    case 'google':
      return new GoogleAIProvider(apiKey)
    default:
      throw new Error('Provider is not available.')
  }
}
