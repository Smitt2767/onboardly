import { db } from '@/db/index.server'
import { getDepartmentById } from '@/features/setup/dal/departments.server'
import { getProviderKey } from '@/features/setup/dal/provider-keys.server'
import {
  deleteSkillChunksBySkillId,
  getSkillById,
  insertSkillChunk,
} from '@/features/skills/dal/skills.server'
import { createAIProvider } from '@/lib/ai/factory'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { decrypt } from '@/lib/utils/crypto'
import { NonRetriableError } from 'inngest'
import { randomUUID } from 'node:crypto'
import { inngest } from '../client'

export const skillEmbed = inngest.createFunction(
  { id: 'skill-embed', retries: 3, triggers: [{ event: 'skill/embed' }] },
  async ({ event, step }) => {
    const { skillId, departmentId } = event.data as { skillId: string; departmentId: string }

    // Step 1: Fetch skill
    const skill = await step.run('fetch-skill', async () => {
      const found = await getSkillById(skillId)
      if (!found) throw new NonRetriableError(`Skill ${skillId} not found`)
      return found
    })

    // Step 2: Embed skill text
    const embeddingResult = await step.run('embed-skill', async () => {
      const text = [skill.name, skill.description, skill.tlNote].filter(Boolean).join('\n\n')

      const dept = await getDepartmentById(departmentId)
      const department = dept.data
      if (!department) throw new NonRetriableError(`Department ${departmentId} not found`)

      const { embeddingModel } = department
      const [provider] = MODEL_PROVIDER_MAP[embeddingModel]
      if (!provider) throw new NonRetriableError(`No provider for model ${embeddingModel}`)

      const providerKey = await getProviderKey(departmentId, provider)
      if (!providerKey) throw new NonRetriableError(`No API key for provider ${provider}`)

      const apiKey = decrypt(providerKey.encryptedApiKey)
      const aiProvider = createAIProvider(provider, apiKey)
      if (!aiProvider.embed)
        throw new NonRetriableError(`Provider ${provider} does not support embeddings`)

      const embedding = await aiProvider.embed(text, embeddingModel)
      return { text, embedding }
    })

    // Step 3: Store chunk
    await step.run('store-chunk', async () => {
      await deleteSkillChunksBySkillId(db, skillId)
      await insertSkillChunk(db, {
        id: randomUUID(),
        skillId,
        departmentId,
        text: embeddingResult.text,
        embedding: embeddingResult.embedding,
      })
    })
  },
)
