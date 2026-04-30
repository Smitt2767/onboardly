import { saveTutorExchangeFn } from '@/features/learning/functions/save-tutor-exchange'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useRef, useState } from 'react'
import { learnQueryKeys } from '../utils/query-keys'
import type { TutorHistoryMessage } from '@/features/learning/functions/get-tutor-history'

export interface TutorMessage {
  id: string
  role: 'user' | 'model'
  content: string
  isStreaming?: boolean
  chunksUsed?: string[]
  skillName?: string | null
  createdAt: string
}

interface UseTutorChatOptions {
  skillId?: string
  skillName?: string
  initialMessages?: TutorHistoryMessage[]
}

export interface UseTutorChatReturn {
  messages: TutorMessage[]
  isStreaming: boolean
  isRateLimited: boolean
  messagesUsed: number
  limit: number
  sendMessage: (text: string) => Promise<void>
  clearMessages: () => void
}

export function useTutorChat({ skillId, skillName, initialMessages = [] }: UseTutorChatOptions): UseTutorChatReturn {
  const queryClient = useQueryClient()
  const [messages, setMessages] = useState<TutorMessage[]>(() =>
    initialMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      chunksUsed: m.chunksUsed ?? undefined,
      skillName: m.skillName,
      createdAt: m.createdAt,
    })),
  )
  const [isStreaming, setIsStreaming] = useState(false)
  const [isRateLimited, setIsRateLimited] = useState(false)
  const [messagesUsed, setMessagesUsed] = useState(0)
  const limit = 50
  const abortRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(
    async (text: string) => {
      if (isStreaming || !text.trim()) return

      const userMessage: TutorMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text.trim(),
        createdAt: new Date().toISOString(),
      }

      const modelMessageId = crypto.randomUUID()
      const modelMessage: TutorMessage = {
        id: modelMessageId,
        role: 'model',
        content: '',
        isStreaming: true,
        createdAt: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, userMessage, modelMessage])
      setIsStreaming(true)

      // Build history window (last 6 messages before this new one)
      const historyWindow = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }))

      let accumulatedContent = ''
      let finalChunksUsed: string[] = []

      try {
        abortRef.current = new AbortController()

        const response = await fetch('/api/tutor/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text.trim(), skillId, skillName, history: historyWindow }),
          signal: abortRef.current.signal,
        })

        const reader = response.body?.getReader()
        if (!reader) throw new Error('no_stream')

        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const jsonStr = line.slice(6)
            let event: Record<string, unknown>
            try {
              event = JSON.parse(jsonStr)
            } catch {
              continue
            }

            if (event.token && typeof event.token === 'string') {
              accumulatedContent += event.token
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === modelMessageId ? { ...m, content: accumulatedContent } : m,
                ),
              )
            } else if (event.done) {
              finalChunksUsed = (event.chunksUsed as string[]) ?? []
              setMessagesUsed((prev) => prev + 1)
            } else if (event.error === 'rate_limited') {
              setIsRateLimited(true)
              setMessagesUsed(typeof event.messagesUsed === 'number' ? event.messagesUsed : 50)
              setMessages((prev) => prev.filter((m) => m.id !== modelMessageId))
              return
            } else if (event.error) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === modelMessageId
                    ? { ...m, content: '__error__', isStreaming: false }
                    : m,
                ),
              )
              return
            }
          }
        }

        // Finalize the model message
        setMessages((prev) =>
          prev.map((m) =>
            m.id === modelMessageId
              ? { ...m, content: accumulatedContent, isStreaming: false, chunksUsed: finalChunksUsed }
              : m,
          ),
        )

        // Persist to DB
        if (accumulatedContent) {
          await saveTutorExchangeFn({
            data: {
              userMessage: text.trim(),
              aiResponse: accumulatedContent,
              skillId,
              chunksUsed: finalChunksUsed,
            },
          })
          queryClient.invalidateQueries({ queryKey: learnQueryKeys.tutorRateLimit() })
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return

        setMessages((prev) =>
          prev.map((m) =>
            m.id === modelMessageId
              ? { ...m, content: '__network_error__', isStreaming: false }
              : m,
          ),
        )
      } finally {
        setIsStreaming(false)
        abortRef.current = null
      }
    },
    [isStreaming, messages, skillId, queryClient],
  )

  const clearMessages = useCallback(() => {
    setMessages([])
    setIsRateLimited(false)
  }, [])

  return { messages, isStreaming, isRateLimited, messagesUsed, limit, sendMessage, clearMessages }
}
