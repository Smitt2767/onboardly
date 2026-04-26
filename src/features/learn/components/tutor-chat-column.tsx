import { cn } from '@/lib/utils'
import { SparklesIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { TutorMessage } from '../hooks/use-tutor-chat'
import { TutorMessageBubble } from './tutor-message'

interface TutorChatColumnProps {
  messages: TutorMessage[]
  isStreaming: boolean
  internName: string
  deptName?: string
  onQuickPrompt: (text: string) => void
  suggestedPrompts?: string[]
  emptyStateSubtitle?: string
}

const DEFAULT_PROMPTS = [
  'What is the branch naming format?',
  'How do PRs work on this team?',
  "What's the code review process?",
]

export function TutorChatColumn({
  messages,
  isStreaming,
  internName,
  deptName,
  onQuickPrompt,
  suggestedPrompts = DEFAULT_PROMPTS,
  emptyStateSubtitle,
}: TutorChatColumnProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const isAtBottomRef = useRef(true)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (isAtBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    isAtBottomRef.current = distanceFromBottom < 80
    setShowScrollBtn(!isAtBottomRef.current && messages.length > 0)
  }, [messages.length])

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10">
          <SparklesIcon className="size-5 text-primary" strokeWidth={1.5} />
        </div>
        <p className="mb-1 text-base font-semibold text-foreground">
          Hi {internName.split(' ')[0]}! I'm your AI tutor
          {deptName ? ` for ${deptName}` : ''}.
        </p>
        <p className="mb-6 max-w-sm text-sm text-muted-foreground">
          {emptyStateSubtitle ??
            "I have access to your team's documentation and I'm here to help you understand anything about how this team works."}
        </p>
        <div className="flex flex-col gap-2">
          {suggestedPrompts.map((p) => (
            <button
              key={p}
              onClick={() => onQuickPrompt(p)}
              className="rounded-xl border border-border/60 bg-muted/30 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-muted/60"
            >
              {p}
            </button>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground/50">
          Answered using your team's documentation only.
        </p>
      </div>
    )
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        <div className="flex flex-col gap-3">
          {messages.map((m) => (
            <TutorMessageBubble key={m.id} message={m} />
          ))}
          {isStreaming && messages[messages.length - 1]?.role !== 'model' && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl border border-border/60 bg-card px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-1.5 animate-bounce rounded-full bg-muted-foreground/40"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        <div ref={bottomRef} />
      </div>

      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className={cn(
            'absolute bottom-4 right-4 z-10 flex size-8 items-center justify-center',
            'rounded-full border border-border/60 bg-background shadow-md',
            'text-muted-foreground transition-opacity hover:text-foreground',
          )}
        >
          <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      )}
    </div>
  )
}
