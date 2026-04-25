import { Button } from '@/components/ui/button'
import { submitTaskFn } from '@/features/learning/functions/submit-task'
import { CheckCircle2, Clock, ExternalLink, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type CompletionType = 'code' | 'written'

interface SubmitTabProps {
  skillId: string
  completionType: CompletionType
  latestSubmission: {
    status: string
    attemptNumber: number
    writtenContent: string | null
    externalLink: string | null
    tlFeedback: string | null
    submittedAt: string
  } | null
}

const MAX_ATTEMPTS = 3

export function SubmitTab({ skillId, completionType, latestSubmission }: SubmitTabProps) {
  const queryClient = useQueryClient()
  const [writtenContent, setWrittenContent] = useState(
    latestSubmission?.status === 'changes_requested' ? (latestSubmission.writtenContent ?? '') : '',
  )
  const [externalLink, setExternalLink] = useState(
    latestSubmission?.status === 'changes_requested' ? (latestSubmission.externalLink ?? '') : '',
  )
  const [linkError, setLinkError] = useState('')
  const [contentError, setContentError] = useState('')

  const submitMutation = useMutation({
    mutationFn: () => {
      const data: Parameters<typeof submitTaskFn>[0]['data'] = {
        skillId,
        submissionType: completionType,
        writtenContent,
        ...(completionType === 'code' ? { externalLink } : {}),
      }
      return submitTaskFn({ data })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skill-detail', skillId] })
    },
  })

  function validate() {
    let valid = true
    setLinkError('')
    setContentError('')

    if (!writtenContent.trim()) {
      setContentError('Written explanation is required.')
      valid = false
    }

    if (completionType === 'code') {
      const trimmed = externalLink.trim()
      if (!trimmed) {
        setLinkError('A GitHub or GitLab link is required.')
        valid = false
      } else if (
        !trimmed.includes('github.com/') &&
        !trimmed.includes('gitlab.com/')
      ) {
        setLinkError('Link must be a GitHub or GitLab URL.')
        valid = false
      }
    }

    return valid
  }

  function handleSubmit() {
    if (!validate()) return
    submitMutation.mutate()
  }

  const status = latestSubmission?.status
  const attemptNumber = latestSubmission?.attemptNumber ?? 0

  // Approved
  if (status === 'approved') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20 p-5 flex items-start gap-3">
          <CheckCircle2 className="size-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-green-700 dark:text-green-400">
              Approved by your Team Lead ✓
            </p>
            <p className="text-sm text-green-700/80 dark:text-green-500 mt-0.5">
              This skill is now marked as complete.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Pending review
  if (status === 'pending_review') {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-border/60 bg-muted/20 p-5 flex items-start gap-3">
          <Clock className="size-5 text-muted-foreground shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-medium text-foreground">Submitted · Awaiting review</p>
            <p className="text-sm text-muted-foreground">
              Attempt {attemptNumber} of {MAX_ATTEMPTS}
            </p>
          </div>
        </div>

        {latestSubmission?.writtenContent && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-muted-foreground">Your explanation:</p>
            <p className="rounded-lg border border-border/60 bg-background p-3 text-sm leading-relaxed text-foreground/80">
              {latestSubmission.writtenContent}
            </p>
          </div>
        )}

        {latestSubmission?.externalLink && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-muted-foreground">Your link:</p>
            <a
              href={latestSubmission.externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              {latestSubmission.externalLink}
              <ExternalLink className="size-3" />
            </a>
          </div>
        )}
      </div>
    )
  }

  // Changes requested — show feedback banner + re-submit form
  const isResubmit = status === 'changes_requested'

  return (
    <div className="space-y-6">
      {isResubmit && latestSubmission?.tlFeedback && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 dark:border-amber-700/50 dark:bg-amber-950/20 p-4 flex items-start gap-3">
          <XCircle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-medium text-amber-800 dark:text-amber-400">Changes requested</p>
            <p className="text-sm text-amber-700 dark:text-amber-500">
              {latestSubmission.tlFeedback}
            </p>
            <p className="text-xs text-amber-600/70 dark:text-amber-600 mt-1">
              Attempt {attemptNumber} of {MAX_ATTEMPTS}
            </p>
          </div>
        </div>
      )}

      {/* Written explanation */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Written Explanation <span className="text-destructive">*</span>
        </label>
        <textarea
          value={writtenContent}
          onChange={(e) => setWrittenContent(e.target.value)}
          placeholder="Explain your approach, what you built, and what you learned…"
          rows={6}
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring/50"
        />
        {contentError && <p className="text-xs text-destructive">{contentError}</p>}
      </div>

      {/* Code link (code type only) */}
      {completionType === 'code' && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            GitHub / GitLab Link <span className="text-destructive">*</span>
          </label>
          <input
            type="url"
            value={externalLink}
            onChange={(e) => setExternalLink(e.target.value)}
            placeholder="https://github.com/your-org/your-repo"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/50"
          />
          {linkError && <p className="text-xs text-destructive">{linkError}</p>}
          <p className="text-xs text-muted-foreground">
            Make sure your repository or PR is set to public before submitting.
          </p>
        </div>
      )}

      <Button
        onClick={handleSubmit}
        disabled={submitMutation.isPending}
        className="gap-2"
      >
        {submitMutation.isPending
          ? 'Submitting…'
          : isResubmit
            ? 'Resubmit for Review'
            : 'Submit for Review'}
      </Button>

      {submitMutation.isError && (
        <p className="text-sm text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
    </div>
  )
}
