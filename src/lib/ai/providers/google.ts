import type { EmbeddingModel, GenerationModel } from '@/lib/constants/enums'
import { GoogleGenAI } from '@google/genai'
import { chat } from '@tanstack/ai'
import { createGeminiChat } from '@tanstack/ai-gemini'
import type { AITestResult, IAIProvider } from '../types'

export class GoogleAIProvider implements IAIProvider {
  private readonly apiKey: string
  private readonly genai: GoogleGenAI

  constructor(apiKey: string) {
    this.apiKey = apiKey
    this.genai = new GoogleGenAI({ apiKey })
  }

  getChatAdapter(model: GenerationModel) {
    return createGeminiChat(model, this.apiKey)
  }
  async embed(text: string, model: EmbeddingModel): Promise<number[]> {
    const result = await this.genai.models.embedContent({
      model,
      contents: text,
      config: { outputDimensionality: 768 },
    })

    return result.embeddings?.[0].values ?? []
  }

  async test(model: GenerationModel): Promise<AITestResult> {
    try {
      const stream = chat({
        adapter: this.getChatAdapter(model),
        messages: [{ role: 'user', content: 'hi' }],
      })
      for await (const _ of stream) {
        break
      }
      return { success: true }
    } catch (e) {
      return {
        success: false,
        error: e instanceof Error ? e.message : 'Unknown error',
      }
    }
  }
}
