import {
  getDocumentById,
  insertDocumentChunks,
  updateDocumentProgress,
} from '@/features/documents/dal/documents.dal'
import { getDepartmentById } from '@/features/setup/dal/departments.server'
import { getProviderKey } from '@/features/setup/dal/provider-keys.server'
import { createAIProvider } from '@/lib/ai/factory'
import { getBlobStore } from '@/lib/blobs/client'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { decrypt } from '@/lib/utils/crypto'
import { NonRetriableError } from 'inngest'
import { randomUUID } from 'node:crypto'
import { inngest } from '../client'

function approxTokens(text: string) {
  return Math.ceil(text.length / 4)
}

function chunkText(text: string, maxTokens = 512, overlapTokens = 50): string[] {
  const segments = text.split(/(?=\n#{1,3} |\n\n)/).filter((s) => s.trim().length > 0)

  const chunks: string[] = []
  let current = ''
  let currentTokens = 0

  for (const segment of segments) {
    const segTokens = approxTokens(segment)

    if (currentTokens + segTokens > maxTokens && current.length > 0) {
      chunks.push(current.trim())
      const overlapChars = overlapTokens * 4
      current = current.slice(-overlapChars) + segment
      currentTokens = approxTokens(current)
    } else {
      current = current + segment
      currentTokens += segTokens
    }
  }

  if (current.trim().length > 0) {
    chunks.push(current.trim())
  }

  return chunks.filter((c) => c.length > 0)
}

export const documentProcessFailure = inngest.createFunction(
  {
    id: 'document-process-failure',
    triggers: [{ event: 'inngest/function.failed' }],
  },
  async ({ event, step }: { event: any; step: any }) => {
    const fnId = event.data.function_id as string
    if (!fnId?.includes('document-process')) return

    const originalEvent = event.data.event as { data: { documentId: string } }
    const { documentId } = originalEvent.data
    if (!documentId) return

    await step.run('mark-failed', async () => {
      await updateDocumentProgress(documentId, {
        status: 'failed',
        processStep: `Failed: ${(event.data.error as { message?: string })?.message ?? 'Unknown error'}`,
      })
    })
  },
)

export const documentProcess = inngest.createFunction(
  { id: 'document-process', retries: 3, triggers: [{ event: 'document/process' }] },
  async ({
    event,
    step,
  }: {
    event: { data: { documentId: string; departmentId: string } }
    step: any
  }) => {
    const { documentId, departmentId } = event.data as {
      documentId: string
      departmentId: string
    }

    // Step 1: Extract text from blob
    const text = await step.run('extract-text', async () => {
      await updateDocumentProgress(documentId, {
        status: 'processing',
        processStep: 'Extracting text',
        processProgress: 10,
      })

      const document = await getDocumentById(documentId)
      if (!document) throw new NonRetriableError(`Document ${documentId} not found`)

      const store = getBlobStore('documents')
      const blob = await store.get(document.fileUrl, { type: 'text' })
      if (blob === null) throw new NonRetriableError(`Blob not found at ${document.fileUrl}`)

      return blob
    })

    // Step 2: Chunk the text
    const chunks = await step.run('chunk-text', async () => {
      await updateDocumentProgress(documentId, {
        processStep: 'Chunking content',
        processProgress: 40,
      })

      return chunkText(text as string)
    })

    // Step 3: Generate embeddings (batches of 50)
    const embeddedChunks = await step.run('embed-chunks', async () => {
      await updateDocumentProgress(documentId, {
        processStep: 'Generating embeddings',
        processProgress: 75,
      })

      const dept = await getDepartmentById(departmentId)
      const department = dept.data
      if (!department) throw new Error(`Department ${departmentId} not found`)

      const { embeddingModel } = department
      const [provider] = MODEL_PROVIDER_MAP[embeddingModel]
      if (!provider) throw new Error(`No provider found for model ${embeddingModel}`)

      const providerKey = await getProviderKey(departmentId, provider)
      if (!providerKey) throw new Error(`No API key found for provider ${provider}`)

      const apiKey = decrypt(providerKey.encryptedApiKey)
      const aiProvider = createAIProvider(provider, apiKey)
      if (!aiProvider.embed) throw new Error(`Provider ${provider} does not support embeddings`)

      const typedChunks = chunks as string[]
      const BATCH_SIZE = 50
      const result: Array<{ text: string; embedding: number[]; position: number }> = []

      for (let i = 0; i < typedChunks.length; i += BATCH_SIZE) {
        const batch = typedChunks.slice(i, i + BATCH_SIZE)
        const embeddings = await Promise.all(
          batch.map((chunk) => aiProvider.embed!(chunk, embeddingModel)),
        )
        for (let j = 0; j < batch.length; j++) {
          result.push({ text: batch[j], embedding: embeddings[j], position: i + j })
        }
      }

      return result
    })

    // Step 4: Store chunks in DB
    await step.run('store-chunks', async () => {
      await updateDocumentProgress(documentId, {
        processStep: 'Indexing knowledge base',
        processProgress: 90,
      })

      const typed = embeddedChunks as Array<{ text: string; embedding: number[]; position: number }>

      await insertDocumentChunks(
        typed.map((chunk) => ({
          id: randomUUID(),
          documentId,
          departmentId,
          text: chunk.text,
          embedding: chunk.embedding,
          position: chunk.position,
          tokenCount: approxTokens(chunk.text),
        })),
      )
    })

    // Step 5: Mark document ready
    await step.run('mark-ready', async () => {
      const typed = embeddedChunks as Array<{ text: string; embedding: number[]; position: number }>
      await updateDocumentProgress(documentId, {
        status: 'ready',
        processStep: 'Complete',
        processProgress: 100,
        chunkCount: typed.length,
        processedAt: new Date(),
      })
    })
  },
)
