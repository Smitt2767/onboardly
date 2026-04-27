import { cn } from '@/lib/utils'
import { SparklesIcon, WrenchIcon } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { TutorMessage } from '../hooks/use-tutor-chat'

interface TutorMessageProps {
  message: TutorMessage
}

function ThinkingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3">
        <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <SparklesIcon className="size-3 text-primary" strokeWidth={2} />
        </div>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 rounded-full bg-muted-foreground/50"
              style={{
                animation: 'tutor-thinking 1.2s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground/60">Thinking…</span>
      </div>
    </div>
  )
}

export function TutorMessageBubble({ message }: TutorMessageProps) {
  const isUser = message.role === 'user'

  if (message.content === '__error__') {
    return (
      <div className="flex justify-start">
        <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm text-muted-foreground">
          <WrenchIcon className="size-3.5 shrink-0 text-muted-foreground/50" strokeWidth={1.5} />
          AI Tutor temporarily unavailable. Try again in a moment.
        </div>
      </div>
    )
  }

  if (message.content === '__network_error__') {
    return (
      <div className="flex justify-start">
        <div className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Connection lost. Check your connection and try again.
        </div>
      </div>
    )
  }

  // Show thinking indicator while waiting for first token
  if (!isUser && message.isStreaming && message.content === '') {
    return <ThinkingIndicator />
  }

  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'border border-border/60 bg-card text-foreground',
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <>
            <div
              className={cn(
                'prose prose-sm dark:prose-invert max-w-none',
                'prose-p:my-1 prose-p:leading-relaxed',
                'prose-ul:my-1 prose-ul:pl-4 prose-ol:my-1 prose-ol:pl-4',
                'prose-li:my-0.5',
                'prose-strong:font-semibold',
                'prose-code:rounded prose-code:bg-muted/60 prose-code:px-1 prose-code:py-0.5 prose-code:text-xs prose-code:font-mono prose-code:before:content-none prose-code:after:content-none',
                'prose-pre:rounded-lg prose-pre:bg-muted/60 prose-pre:p-3 prose-pre:text-xs',
                'prose-headings:font-semibold prose-headings:my-2',
              )}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content + (message.isStreaming ? ' ▋' : '')}
              </ReactMarkdown>
            </div>
            {!message.isStreaming && message.content.includes("I don't have that") && (
              <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs text-amber-600 dark:text-amber-400">
                The answer wasn't found in the documentation.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
