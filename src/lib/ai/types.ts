import type { EmbeddingModel, GenerationModel } from '@/lib/constants/enums'
import type { SchemaInput } from '@tanstack/ai'

export interface AITestResult {
  success: boolean
  error?: string
}

export interface GenerateParams<TSchema extends SchemaInput | undefined = undefined> {
  systemPrompt: string
  userPrompt: string
  model: GenerationModel
  outputSchema?: TSchema
}

export interface IAIProvider {
  /** Returns a TanStack AI chat adapter for the given model */
  getChatAdapter: (model: GenerationModel) => unknown
  /** Sends a minimal message to validate the API key */
  test: (model: GenerationModel) => Promise<AITestResult>
  /** Generates an embedding vector for the given text. Only supported by providers with embedding models. */
  embed?: (text: string, model: EmbeddingModel) => Promise<number[]>
  /** Generates structured output using outputSchema, or plain text if omitted. */
  generate?: <TSchema extends SchemaInput | undefined = undefined>(
    params: GenerateParams<TSchema>,
  ) => Promise<TSchema extends SchemaInput ? unknown : string>
}
