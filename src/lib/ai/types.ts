import type { EmbeddingModel, GenerationModel } from '@/lib/constants/enums'

export interface AITestResult {
  success: boolean
  error?: string
}

export interface IAIProvider {
  /** Returns a TanStack AI chat adapter for the given model */
  getChatAdapter: (model: GenerationModel) => unknown
  /** Sends a minimal message to validate the API key */
  test: (model: GenerationModel) => Promise<AITestResult>
  /** Generates an embedding vector for the given text. Only supported by providers with embedding models. */
  embed?: (text: string, model: EmbeddingModel) => Promise<number[]>
}
