import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { LessonStatus } from '@/lib/constants/enums'
import { BookOpen, RefreshCw, Zap } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { generateLessonFn } from '@/features/learning/functions/generate-lesson'
import { markLessonReadFn } from '@/features/learning/functions/mark-lesson-read'
import { getLessonContentFn } from '@/features/learning/functions/get-lesson-content'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

interface LearnTabProps {
  skillId: string
  skillName: string
  lessonStatus: LessonStatus
  lessonReadAt: string | null
  lessonVersion: number
  onLessonRead: () => void
}

export function LearnTab({
  skillId,
  skillName,
  lessonStatus,
  lessonReadAt,
  lessonVersion,
  onLessonRead,
}: LearnTabProps) {
  const queryClient = useQueryClient()
  const [showRegenerateNote, setShowRegenerateNote] = useState(false)
  const [regenerateNote, setRegenerateNote] = useState('')

  const { data: lessonData, isLoading: isLoadingContent } = useQuery({
    queryKey: ['lesson-content', skillId],
    queryFn: () => getLessonContentFn({ data: { skillId } }),
    enabled: lessonStatus === 'ready',
    staleTime: 10 * 60 * 1000,
  })

  const generateMutation = useMutation({
    mutationFn: (note?: string) =>
      generateLessonFn({ data: { skillId, ...(note ? { regenerateNote: note } : {}) } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skill-detail', skillId] })
      setShowRegenerateNote(false)
      setRegenerateNote('')
    },
  })

  const markReadMutation = useMutation({
    mutationFn: () => markLessonReadFn({ data: { skillId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skill-detail', skillId] })
      onLessonRead()
    },
  })

  if (lessonStatus === 'not_generated') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <BookOpen className="size-8 text-primary" />
        </div>
        <div className="space-y-2">
          <p className="font-medium text-foreground">No lesson generated yet</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Click Generate to create your personalized lesson based on your experience level.
          </p>
        </div>
        <Button
          onClick={() => generateMutation.mutate(undefined)}
          disabled={generateMutation.isPending}
          className="gap-2"
        >
          <Zap className="size-4" />
          {generateMutation.isPending ? 'Generating…' : 'Generate My Lesson'}
        </Button>
      </div>
    )
  }

  if (lessonStatus === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div className="flex size-16 animate-pulse items-center justify-center rounded-2xl bg-primary/10">
          <Zap className="size-8 text-primary" />
        </div>
        <div className="space-y-2">
          <p className="font-medium text-foreground">Generating your personalized lesson…</p>
          <p className="text-sm text-muted-foreground">This usually takes 30–60 seconds.</p>
        </div>
        <div className="w-full max-w-sm space-y-3 rounded-xl border border-border/60 bg-muted/30 p-4 text-left">
          {[
            { label: 'Retrieving team documentation', done: true },
            { label: 'Building lesson at your level…', active: true },
            { label: 'Preparing your content', done: false },
          ].map((step) => (
            <div key={step.label} className="flex items-center gap-3 text-sm">
              <span
                className={
                  step.done
                    ? 'text-green-500'
                    : step.active
                      ? 'text-primary animate-spin'
                      : 'text-muted-foreground'
                }
              >
                {step.done ? '✅' : step.active ? '⚙️' : '○'}
              </span>
              <span className={step.done || step.active ? 'text-foreground' : 'text-muted-foreground'}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (lessonStatus === 'failed') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div className="space-y-2">
          <p className="font-medium text-foreground">We had trouble preparing your lesson.</p>
          <p className="text-sm text-muted-foreground">This usually resolves on retry.</p>
        </div>
        <Button
          onClick={() => generateMutation.mutate(undefined)}
          disabled={generateMutation.isPending}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className="size-4" />
          {generateMutation.isPending ? 'Retrying…' : 'Try Again'}
        </Button>
      </div>
    )
  }

  if (lessonStatus === 'ready') {
    if (isLoadingContent || !lessonData) {
      return (
        <div className="space-y-4 py-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      )
    }

    const content = lessonData.data.content
    const isRead = !!lessonReadAt
    const MAX_REGENERATIONS = 3

    return (
      <div className="space-y-8">
        <div className="prose prose-base dark:prose-invert max-w-none
          prose-headings:font-semibold prose-headings:tracking-tight
          prose-h1:text-2xl prose-h2:text-xl prose-h2:mt-8 prose-h3:text-base
          prose-p:leading-relaxed prose-p:text-foreground/90
          prose-li:text-foreground/90
          prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[0.9em] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
          prose-pre:text-sm prose-pre:leading-relaxed
          prose-blockquote:border-l-primary/50 prose-blockquote:text-muted-foreground
          prose-strong:text-foreground prose-strong:font-semibold
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-hr:border-border/60">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>{content}</ReactMarkdown>
        </div>

        {/* Regenerate controls */}
        {lessonVersion < MAX_REGENERATIONS ? (
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border/60">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => generateMutation.mutate(undefined)}
              disabled={generateMutation.isPending}
            >
              <RefreshCw className="size-3.5" />
              Regenerate Lesson
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              onClick={() => setShowRegenerateNote((v) => !v)}
            >
              Regenerate with a note
            </Button>
          </div>
        ) : (
          <div className="pt-4 border-t border-border/60">
            <p className="text-sm text-muted-foreground">
              You've used all regenerations.{' '}
              <button className="text-primary underline underline-offset-4">
                Ask your AI Tutor
              </button>{' '}
              if you need more help.
            </p>
          </div>
        )}

        {showRegenerateNote && (
          <div className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-4">
            <p className="text-sm font-medium">What would you like changed?</p>
            <textarea
              value={regenerateNote}
              onChange={(e) => setRegenerateNote(e.target.value)}
              placeholder="e.g. More examples, simpler explanation, focus on X…"
              rows={3}
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
            />
            <Button
              size="sm"
              onClick={() => generateMutation.mutate(regenerateNote)}
              disabled={generateMutation.isPending || !regenerateNote.trim()}
            >
              {generateMutation.isPending ? 'Regenerating…' : 'Regenerate →'}
            </Button>
          </div>
        )}

        {/* Completion checkbox */}
        {!isRead ? (
          <div className="rounded-xl border border-border/60 bg-muted/20 p-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-0.5 size-5 cursor-pointer rounded accent-primary"
                onChange={(e) => {
                  if (e.target.checked) markReadMutation.mutate()
                }}
                disabled={markReadMutation.isPending}
              />
              <div className="space-y-0.5">
                <p className="text-sm font-medium leading-none">
                  I've read and understood this lesson
                </p>
                <p className="text-xs text-muted-foreground">
                  This will unlock the {lessonStatus === 'ready' ? 'next' : ''} tab.
                </p>
              </div>
            </label>
          </div>
        ) : (
          <div className="rounded-xl border border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20 p-4">
            <p className="text-sm text-green-700 dark:text-green-400">
              ✓ You've marked this lesson as read.
            </p>
          </div>
        )}
      </div>
    )
  }

  return null
}
