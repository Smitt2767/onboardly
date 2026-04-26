import { useState } from 'react'
import { CheckCircle2, ExternalLink, Inbox, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { ReviewItem } from '../functions/get-reviews'
import { useApproveSubmission } from '../hooks/use-approve-submission'
import { useRequestChanges } from '../hooks/use-request-changes'
import type { ReviewStatusFilter } from '../hooks/use-reviews'
import { useReviews } from '../hooks/use-reviews'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso))
}

// ─── Filter tabs ─────────────────────────────────────────────────────────────

const FILTERS: { value: ReviewStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'changes_requested', label: 'Changes Requested' },
]

function FilterTabs({
  active,
  counts,
  onChange,
}: {
  active: ReviewStatusFilter
  counts: Record<ReviewStatusFilter, number>
  onChange: (v: ReviewStatusFilter) => void
}) {
  return (
    <div className="flex items-center gap-1 border-b border-white/8 px-6">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={cn(
            'flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
            active === f.value
              ? 'border-white text-white'
              : 'border-transparent text-white/40 hover:text-white/70',
          )}
        >
          {f.label}
          {counts[f.value] > 0 && (
            <span
              className={cn(
                'rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                active === f.value ? 'bg-white/15 text-white' : 'bg-white/8 text-white/50',
              )}
            >
              {counts[f.value]}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

// ─── Dialogs ─────────────────────────────────────────────────────────────────

function ApproveDialog({
  submission,
  onClose,
}: {
  submission: ReviewItem
  onClose: () => void
}) {
  const approve = useApproveSubmission()

  function handleConfirm() {
    approve.mutate(submission.submissionId, {
      onSuccess: () => {
        toast.success(`Approved ${submission.internName}'s submission.`)
        onClose()
      },
      onError: () => {
        toast.error('Failed to approve submission.')
      },
    })
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Approve submission?</DialogTitle>
          <DialogDescription>
            {submission.internName}'s submission for <strong>{submission.skillName}</strong> will be
            marked as approved and they will be notified.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={approve.isPending}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={approve.isPending}>
            {approve.isPending ? <Spinner className="mr-2 size-4" /> : null}
            Approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RequestChangesDialog({
  submission,
  onClose,
}: {
  submission: ReviewItem
  onClose: () => void
}) {
  const [feedback, setFeedback] = useState('')
  const requestChanges = useRequestChanges()

  function handleSend() {
    if (!feedback.trim()) return
    requestChanges.mutate(
      { submissionId: submission.submissionId, feedbackNote: feedback.trim() },
      {
        onSuccess: () => {
          toast.success('Feedback sent.')
          onClose()
        },
        onError: () => {
          toast.error('Failed to send feedback.')
        },
      },
    )
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request changes</DialogTitle>
          <DialogDescription>
            Explain what {submission.internName} needs to improve for{' '}
            <strong>{submission.skillName}</strong>.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="What needs to be improved…"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={4}
          className="resize-none"
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={requestChanges.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={!feedback.trim() || requestChanges.isPending}
          >
            {requestChanges.isPending ? <Spinner className="mr-2 size-4" /> : null}
            Send Feedback
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Submission card ──────────────────────────────────────────────────────────

function SubmissionCard({ item }: { item: ReviewItem }) {
  const [showApprove, setShowApprove] = useState(false)
  const [showChanges, setShowChanges] = useState(false)

  const isPending = item.status === 'pending_review'
  const isApproved = item.status === 'approved'
  const isChangesRequested = item.status === 'changes_requested'

  return (
    <>
      <div className="rounded-xl border border-white/8 bg-white/[0.03] p-5">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">{item.internName}</p>
            <p className="mt-0.5 text-xs text-white/50">{item.skillName}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isApproved && (
              <Badge variant="success-light" className="flex items-center gap-1">
                <CheckCircle2 className="size-3" />
                Approved
              </Badge>
            )}
            {isChangesRequested && (
              <Badge variant="destructive-light" className="flex items-center gap-1">
                <RotateCcw className="size-3" />
                Changes Requested
              </Badge>
            )}
            {isPending && <Badge variant="warning-light">Pending Review</Badge>}
          </div>
        </div>

        {/* Meta */}
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-white/40">
          <span className="capitalize">{item.submissionType === 'code' ? 'Code Submission' : 'Written Explanation'}</span>
          <span>·</span>
          <span>Submitted {relativeTime(item.submittedAt)}</span>
          <span>·</span>
          <span>Attempt {item.attemptNumber} of 3</span>
        </div>

        {/* Written content */}
        {item.writtenContent && (
          <div className="mb-3 rounded-lg border border-white/6 bg-white/[0.02] p-3">
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-white/30">
              Written explanation
            </p>
            <p className="text-sm leading-relaxed text-white/70">{item.writtenContent}</p>
          </div>
        )}

        {/* Links */}
        {(item.externalLink || item.repoLink) && (
          <div className="mb-3 flex flex-wrap gap-2">
            {item.externalLink && (
              <a
                href={item.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-colors hover:text-white"
              >
                <ExternalLink className="size-3" />
                {item.linkType ? item.linkType.charAt(0).toUpperCase() + item.linkType.slice(1) : 'Link'}
              </a>
            )}
            {item.repoLink && (
              <a
                href={item.repoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-colors hover:text-white"
              >
                <ExternalLink className="size-3" />
                Repository
              </a>
            )}
          </div>
        )}

        {/* Previous feedback */}
        {isChangesRequested && item.tlFeedback && (
          <div className="mb-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-amber-400/70">
              Your feedback
            </p>
            <p className="text-sm leading-relaxed text-white/60">{item.tlFeedback}</p>
          </div>
        )}

        {/* Actions */}
        {isPending && (
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowChanges(true)}
              className="gap-1.5 text-xs"
            >
              <RotateCcw className="size-3" />
              Request Changes
            </Button>
            <Button size="sm" onClick={() => setShowApprove(true)} className="gap-1.5 text-xs">
              <CheckCircle2 className="size-3" />
              Approve
            </Button>
          </div>
        )}
      </div>

      {showApprove && (
        <ApproveDialog submission={item} onClose={() => setShowApprove(false)} />
      )}
      {showChanges && (
        <RequestChangesDialog submission={item} onClose={() => setShowChanges(false)} />
      )}
    </>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SubmissionSkeleton() {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.03] p-5">
      <div className="mb-3 flex items-start justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-32 bg-white/8" />
          <Skeleton className="h-2.5 w-24 bg-white/5" />
        </div>
        <Skeleton className="h-5 w-24 rounded-full bg-white/8" />
      </div>
      <Skeleton className="mb-3 h-2.5 w-56 bg-white/5" />
      <Skeleton className="h-16 w-full rounded-lg bg-white/5" />
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

const EMPTY_MESSAGES: Record<ReviewStatusFilter, string> = {
  all: 'No submissions yet. They appear here when interns submit skills.',
  pending: "No pending reviews — you're all caught up ✓",
  approved: 'No submissions with this status.',
  changes_requested: 'No submissions with this status.',
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ReviewsPage() {
  const [filter, setFilter] = useState<ReviewStatusFilter>('pending')
  const { reviews, isLoading } = useReviews(filter)
  const { reviews: allReviews } = useReviews('all')

  const counts: Record<ReviewStatusFilter, number> = {
    all: allReviews.length,
    pending: allReviews.filter((r) => r.status === 'pending_review').length,
    approved: allReviews.filter((r) => r.status === 'approved').length,
    changes_requested: allReviews.filter((r) => r.status === 'changes_requested').length,
  }

  const pendingCount = counts.pending

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/8 px-6 py-5">
        <h1 className="text-lg font-semibold text-white">Reviews</h1>
        {pendingCount > 0 && (
          <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-400">
            {pendingCount} pending
          </span>
        )}
      </div>

      {/* Filter tabs */}
      <FilterTabs active={filter} counts={counts} onChange={setFilter} />

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SubmissionSkeleton key={i} />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Inbox className="mb-3 size-10 text-white/20" />
            <p className="text-sm text-white/40">{EMPTY_MESSAGES[filter]}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((item) => (
              <SubmissionCard key={item.submissionId} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
