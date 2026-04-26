import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ArrowUpIcon } from 'lucide-react'
import { useCallback, useRef } from 'react'

interface TutorInputBarProps {
  onSend: (text: string) => void
  isStreaming: boolean
  isRateLimited: boolean
  messagesUsed: number
  limit: number
  resetsAt?: string
  placeholder?: string
}

export function TutorInputBar({
  onSend,
  isStreaming,
  isRateLimited,
  messagesUsed,
  limit,
  resetsAt,
  placeholder = "Ask anything about your team's docs…",
}: TutorInputBarProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const remaining = Math.max(0, limit - messagesUsed)

  const handleSend = useCallback(() => {
    const value = textareaRef.current?.value.trim()
    if (!value || isStreaming || isRateLimited) return
    onSend(value)
    if (textareaRef.current) {
      textareaRef.current.value = ''
      textareaRef.current.style.height = 'auto'
    }
  }, [isStreaming, isRateLimited, onSend])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend],
  )

  const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const el = e.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }, [])

  if (isRateLimited) {
    return (
      <div className="border-t border-border/60 bg-background p-4">
        <div className="rounded-xl bg-amber-500/10 px-4 py-3 text-center">
          <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
            You've reached today's message limit ({limit}/{limit}).
          </p>
          {resetsAt && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Resets at midnight in your timezone.
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="border-t border-border/60 bg-background px-4 py-3">
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          disabled={isStreaming || isRateLimited}
          placeholder={placeholder}
          maxLength={2000}
          rows={1}
          className={cn(
            'flex-1 resize-none rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50',
            'focus:outline-none focus:ring-2 focus:ring-ring/40',
            'disabled:opacity-50',
            'max-h-[120px] overflow-y-auto',
          )}
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={isStreaming || isRateLimited}
          className="mb-0.5 size-10 shrink-0 rounded-xl"
        >
          <ArrowUpIcon className="size-4" strokeWidth={2.5} />
        </Button>
      </div>
      <p className="mt-1.5 text-right text-xs text-muted-foreground/50">
        {remaining} messages left today
      </p>
    </div>
  )
}
