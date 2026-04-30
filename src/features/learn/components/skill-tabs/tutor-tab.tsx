import { authClient } from '@/lib/auth/auth-client'
import { SparklesIcon, CheckCircle2Icon, ExternalLinkIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useTutorHistoryBySkill } from '../../hooks/use-tutor-history'
import { useTutorRateLimit } from '../../hooks/use-tutor-rate-limit'
import { useTutorChat } from '../../hooks/use-tutor-chat'
import { TutorChatColumn } from '../tutor-chat-column'
import { TutorInputBar } from '../tutor-input-bar'
import type { TutorHistoryMessage } from '@/features/learning/functions/get-tutor-history'

interface TutorTabProps {
  skillId: string
  skillName: string
  isCompleted?: boolean
}

interface SkillTutorChatProps {
  skillId: string
  skillName: string
  internName: string
  isCompleted: boolean
  initialMessages: TutorHistoryMessage[]
}

function SkillTutorChat({
  skillId,
  skillName,
  internName,
  isCompleted,
  initialMessages,
}: SkillTutorChatProps) {
  const { data: rateLimit } = useTutorRateLimit()
  const { messages, isStreaming, isRateLimited, messagesUsed, limit, sendMessage } = useTutorChat({
    skillId,
    skillName,
    initialMessages,
  })

  const suggestedPrompts = [
    `What should I focus on for ${skillName}?`,
    `Can you explain the key concepts in ${skillName}?`,
    'What are common mistakes to avoid?',
  ]

  return (
    <div className="flex flex-col rounded-xl border border-border/60 overflow-hidden" style={{ height: 'min(580px, calc(100dvh - 280px))' }}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 bg-background">
        <div className="flex items-center gap-2">
          <SparklesIcon className="size-3.5 text-primary" strokeWidth={1.5} />
          <span className="text-sm font-medium text-foreground">AI Tutor</span>
          <span className="text-xs text-muted-foreground/60">— scoped to {skillName}</span>
        </div>
        <Link
          to="/learn/tutor/"
          search={{ skillId }}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Open in full page
          <ExternalLinkIcon className="size-3" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Completed banner */}
      {isCompleted && (
        <div className="flex items-center gap-2 border-b border-border/60 bg-emerald-500/5 px-4 py-2">
          <CheckCircle2Icon className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            You've completed this skill — use the tutor to review or go deeper.
          </p>
        </div>
      )}

      {/* Chat */}
      <TutorChatColumn
        messages={messages}
        isStreaming={isStreaming}
        internName={internName}
        onQuickPrompt={sendMessage}
        suggestedPrompts={suggestedPrompts}
        emptyStateSubtitle={`Ask me anything about ${skillName}. I'll answer using your team's documentation.`}
      />

      {/* Input */}
      <TutorInputBar
        onSend={sendMessage}
        isStreaming={isStreaming}
        isRateLimited={isRateLimited}
        messagesUsed={rateLimit?.messagesUsed ?? messagesUsed}
        limit={rateLimit?.limit ?? limit}
        resetsAt={rateLimit?.resetsAt}
        placeholder={`Ask about ${skillName}…`}
      />
    </div>
  )
}

export function TutorTab({ skillId, skillName, isCompleted = false }: TutorTabProps) {
  const { data: session } = authClient.useSession()
  const { data: history, isLoading } = useTutorHistoryBySkill(skillId)
  const internName = session?.user.name ?? 'Intern'

  if (isLoading) {
    return (
      <div className="flex flex-col rounded-xl border border-border/60 overflow-hidden" style={{ height: 'min(580px, calc(100dvh - 280px))' }}>
        <div className="border-b border-border/60 px-4 py-3">
          <div className="h-4 w-32 animate-pulse rounded bg-muted/40" />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <SparklesIcon className="size-4 animate-pulse" strokeWidth={1.5} />
            Loading tutor...
          </div>
        </div>
      </div>
    )
  }

  return (
    <SkillTutorChat
      skillId={skillId}
      skillName={skillName}
      internName={internName}
      isCompleted={isCompleted}
      initialMessages={history ?? []}
    />
  )
}
