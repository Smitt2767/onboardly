import { useSearch } from '@tanstack/react-router'
import { authClient } from '@/lib/auth/auth-client'
import { SparklesIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useTutorHistory } from '../hooks/use-tutor-history'
import { useTutorRateLimit } from '../hooks/use-tutor-rate-limit'
import { useTutorChat } from '../hooks/use-tutor-chat'
import { TutorChatColumn } from './tutor-chat-column'
import { TutorContextPanel } from './tutor-context-panel'
import { TutorInputBar } from './tutor-input-bar'

export function GlobalTutorPage() {
  const { data: session } = authClient.useSession()
  const { skillId } = useSearch({ strict: false }) as { skillId?: string }
  const [contextOpen, setContextOpen] = useState(false)

  // Disable parent <main> scroll so the chat column scrolls internally
  useEffect(() => {
    const main = document.querySelector('.learn-main') as HTMLElement | null
    if (main) main.style.overflow = 'hidden'
    return () => {
      if (main) main.style.overflow = ''
    }
  }, [])

  const { data: history, isLoading } = useTutorHistory()
  const { data: rateLimit } = useTutorRateLimit()

  const internName = session?.user.name ?? 'Intern'
  const deptName = undefined

  const { messages, isStreaming, isRateLimited, messagesUsed, limit, sendMessage } = useTutorChat({
    skillId,
    initialMessages: history ?? [],
  })

  const handleQuickPrompt = (text: string) => {
    if (contextOpen) setContextOpen(false)
    sendMessage(text)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col" style={{ height: 'calc(100dvh - 3.5rem)' }}>
        <div className="border-b border-border/60 px-6 py-4">
          <div className="h-5 w-24 animate-pulse rounded bg-muted/40" />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <SparklesIcon className="size-4 animate-pulse" />
            Loading tutor...
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100dvh - 3.5rem)' }}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-6 py-4">
        <div className="flex items-center gap-2">
          <SparklesIcon className="size-4 text-primary" strokeWidth={1.5} />
          <h2 className="text-sm font-semibold text-foreground">AI Tutor</h2>
        </div>
        <button
          onClick={() => setContextOpen((v) => !v)}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors lg:hidden',
            contextOpen
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted/40 text-muted-foreground hover:bg-muted/60',
          )}
        >
          {contextOpen ? (
            <XIcon className="size-3.5" strokeWidth={2} />
          ) : (
            <SlidersHorizontalIcon className="size-3.5" strokeWidth={1.5} />
          )}
          Context
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat column */}
        <div
          className={cn(
            'flex flex-col',
            'w-full lg:w-3/5',
            contextOpen && 'hidden lg:flex',
          )}
        >
          <TutorChatColumn
            messages={messages}
            isStreaming={isStreaming}
            internName={internName}
            deptName={deptName}
            onQuickPrompt={handleQuickPrompt}
          />
          <TutorInputBar
            onSend={sendMessage}
            isStreaming={isStreaming}
            isRateLimited={isRateLimited}
            messagesUsed={rateLimit?.messagesUsed ?? messagesUsed}
            limit={rateLimit?.limit ?? limit}
            resetsAt={rateLimit?.resetsAt}
          />
        </div>

        {/* Context panel — desktop always visible, mobile slide-in */}
        <div
          className={cn(
            'border-l border-border/60 bg-muted/10',
            'hidden lg:block lg:w-2/5',
            contextOpen && 'block w-full lg:block lg:w-2/5',
          )}
        >
          <TutorContextPanel
            skillId={skillId}
            messagesUsed={rateLimit?.messagesUsed ?? messagesUsed}
            limit={rateLimit?.limit ?? limit}
            internName={internName}
            deptName={deptName}
            onQuickPrompt={handleQuickPrompt}
          />
        </div>
      </div>
    </div>
  )
}
