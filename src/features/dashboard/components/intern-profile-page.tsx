import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Circle,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'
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
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { InternSkillProgressItem } from '../functions/get-intern-progress'
import { useInternProfile } from '../hooks/use-intern-profile'
import { useInternProgress } from '../hooks/use-intern-progress'
import { useInternQuizResults } from '../hooks/use-intern-quiz-results'
import { useInternSubmissions } from '../hooks/use-intern-submissions'
import { useInternTlNote } from '../hooks/use-intern-tl-note'
import { useInternTutorActivity } from '../hooks/use-intern-tutor-activity'
import { useOverrideSkillStatus } from '../hooks/use-override-skill-status'
import { useSaveInternTlNote } from '../hooks/use-save-intern-tl-note'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string | null): string {
  if (!iso) return '—'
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

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso))
}

const MOOD_EMOJI: Record<string, string> = {
  lost: '😰',
  getting_there: '😐',
  confident: '😊',
  flying: '🚀',
}

// ─── Status helpers ───────────────────────────────────────────────────────────

type BadgeVariant = 'success-light' | 'warning-light' | 'info-light' | 'destructive-light' | 'outline' | 'secondary'

function skillStatusBadge(status: string): { variant: BadgeVariant; label: string } {
  switch (status) {
    case 'completed': return { variant: 'success-light', label: 'Completed' }
    case 'overridden': return { variant: 'success-light', label: 'Overridden' }
    case 'pending_review': return { variant: 'warning-light', label: 'Pending Review' }
    case 'in_progress': return { variant: 'info-light', label: 'In Progress' }
    case 'stuck': return { variant: 'destructive-light', label: 'Stuck' }
    case 'lesson_ready': return { variant: 'outline', label: 'Lesson Ready' }
    case 'not_started': return { variant: 'outline', label: 'Not Started' }
    default: return { variant: 'outline', label: status.replace(/_/g, ' ') }
  }
}

function submissionStatusBadge(status: string): { variant: BadgeVariant; label: string } {
  switch (status) {
    case 'approved': return { variant: 'success-light', label: 'Approved' }
    case 'pending_review': return { variant: 'warning-light', label: 'Pending Review' }
    case 'changes_requested': return { variant: 'destructive-light', label: 'Changes Requested' }
    default: return { variant: 'outline', label: status.replace(/_/g, ' ') }
  }
}

// ─── Override Skill Dialog ────────────────────────────────────────────────────

function OverrideSkillDialog({
  open,
  onOpenChange,
  skillName,
  onConfirm,
  isPending,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  skillName: string
  onConfirm: (reason: string) => void
  isPending: boolean
}) {
  const [reason, setReason] = useState('')

  function handleConfirm() {
    if (!reason.trim()) return toast.error('Please provide a reason.')
    onConfirm(reason.trim())
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!isPending) { onOpenChange(v); setReason('') } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mark as Complete</DialogTitle>
          <DialogDescription>
            Override completion for <span className="font-medium text-white/80">{skillName}</span>.
            This cannot be undone. Please provide a reason.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Demonstrated competency in team review session"
          rows={3}
          className="resize-none"
        />
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleConfirm} disabled={isPending || !reason.trim()}>
            {isPending ? <Spinner className="size-3.5" /> : 'Mark as Complete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Profile Header ───────────────────────────────────────────────────────────

function ProfileHeader({ internId }: { internId: string }) {
  const { profile, isLoading } = useInternProfile(internId)

  const initials = profile?.intern.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  if (isLoading) {
    return (
      <div className="flex items-start gap-5 border-b border-white/8 px-6 py-5">
        <Skeleton className="size-14 shrink-0 rounded-full bg-white/8" />
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-40 bg-white/8" />
            <Skeleton className="h-5 w-20 rounded-full bg-white/6" />
          </div>
          <Skeleton className="h-3.5 w-56 bg-white/5" />
          <div className="flex items-center gap-4 pt-1">
            <Skeleton className="h-2 w-48 bg-white/6" />
            <Skeleton className="h-4 w-24 bg-white/5" />
          </div>
        </div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="border-b border-white/8 px-6 py-5">
      <div className="flex items-start gap-5">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl font-semibold text-white/80">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-semibold text-white">{profile.intern.name}</h2>
            <Badge size="sm" variant="outline" radius="full" className="text-white/50">
              {profile.intern.cohortName}
            </Badge>
          </div>

          <p className="mt-0.5 text-sm text-white/50">{profile.intern.email}</p>
          <p className="mt-0.5 text-xs text-white/35">Joined {formatDate(profile.intern.joinedAt)}</p>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="flex min-w-[180px] items-center gap-2">
              <Progress value={profile.overallProgress} className="h-1.5 flex-1" />
              <span className="shrink-0 text-xs text-white/50">{profile.overallProgress}% complete</span>
            </div>
            <span className="text-xs text-white/40">{profile.totalPoints.toLocaleString()} pts</span>
          </div>

          {/* Mood history */}
          <div className="mt-3 flex items-center gap-1.5">
            <span className="text-[11px] text-white/30">Mood (7d):</span>
            {profile.moodLast7Days.map(({ date, mood }) => (
              <span
                key={date}
                title={mood ? `${formatDate(date)}: ${mood.replace(/_/g, ' ')}` : formatDate(date)}
                className="text-base leading-none"
              >
                {mood ? (MOOD_EMOJI[mood] ?? mood) : <span className="inline-block size-4 rounded-full bg-white/8" />}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Progress Tab ─────────────────────────────────────────────────────────────

function ProgressTab({ internId }: { internId: string }) {
  const { progress, isLoading } = useInternProgress(internId)
  const override = useOverrideSkillStatus(internId)
  const [overrideSkill, setOverrideSkill] = useState<InternSkillProgressItem | null>(null)

  const grouped = progress.reduce<Record<number, InternSkillProgressItem[]>>((acc, skill) => {
    if (!acc[skill.weekNumber]) acc[skill.weekNumber] = []
    acc[skill.weekNumber].push(skill)
    return acc
  }, {})

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-20 bg-white/8" />
            {Array.from({ length: 2 }).map((_, j) => (
              <Skeleton key={j} className="h-14 w-full rounded-xl bg-white/5" />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (progress.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-white/40">No curriculum generated yet for this intern.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 p-4">
      {Object.entries(grouped)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([week, skills]) => (
          <div key={week}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/40">
              Week {week}
            </p>
            <div className="space-y-2">
              {skills.map((skill) => {
                const { variant, label } = skillStatusBadge(skill.status)
                const isDone = skill.status === 'completed' || skill.status === 'overridden'
                const canOverride = !isDone

                return (
                  <div
                    key={skill.skillId}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border px-4 py-3',
                      isDone
                        ? 'border-white/6 bg-white/2'
                        : skill.isStuck
                          ? 'border-amber-500/20 bg-amber-500/4'
                          : 'border-white/8 bg-white/3',
                    )}
                  >
                    {isDone ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    ) : skill.isStuck ? (
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />
                    ) : (
                      <Circle className="mt-0.5 size-4 shrink-0 text-white/20" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-white">{skill.skillName}</span>
                        <Badge size="sm" variant={variant} radius="full">{label}</Badge>
                        <Badge size="sm" variant="outline" radius="full" className="text-white/40">
                          {skill.completionType}
                        </Badge>
                        <span className="text-xs text-white/30" style={{ borderLeft: `3px solid ${skill.categoryColour}`, paddingLeft: 6 }}>
                          {skill.categoryName}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-white/40">
                        <span>{skill.estimatedHours}h est.</span>
                        {skill.timeSpentMinutes > 0 && (
                          <span>{Math.round(skill.timeSpentMinutes / 60 * 10) / 10}h spent</span>
                        )}
                        {skill.score != null && <span>Score: {skill.score}%</span>}
                        {skill.submissionStatus && skill.submissionStatus !== skill.status && (
                          <Badge size="sm" variant={submissionStatusBadge(skill.submissionStatus).variant} radius="full">
                            {submissionStatusBadge(skill.submissionStatus).label}
                          </Badge>
                        )}
                        {skill.completedAt && <span>Done {formatDate(skill.completedAt)}</span>}
                        {skill.overrideReason && (
                          <span className="text-white/30">Override: {skill.overrideReason}</span>
                        )}
                      </div>
                    </div>

                    {canOverride && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0 text-xs"
                        onClick={() => setOverrideSkill(skill)}
                      >
                        <ShieldCheck className="size-3.5" />
                        Override
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

      <OverrideSkillDialog
        open={overrideSkill !== null}
        onOpenChange={(v) => !v && setOverrideSkill(null)}
        skillName={overrideSkill?.skillName ?? ''}
        isPending={override.isPending}
        onConfirm={(reason) => {
          if (!overrideSkill) return
          override.mutate({ skillId: overrideSkill.skillId, reason }, {
            onSuccess: () => setOverrideSkill(null),
          })
        }}
      />
    </div>
  )
}

// ─── Quiz Results Tab ─────────────────────────────────────────────────────────

function QuizResultsTab({ internId }: { internId: string }) {
  const { attempts, isLoading } = useInternQuizResults(internId)

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl bg-white/5" />
        ))}
      </div>
    )
  }

  if (attempts.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-white/40">No quiz attempts yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2 p-4">
      {attempts.map((attempt) => (
        <div
          key={attempt.id}
          className="flex items-center gap-4 rounded-xl border border-white/8 bg-white/3 px-4 py-3"
        >
          <div
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
              attempt.passed ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400',
            )}
          >
            {attempt.percentage}%
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{attempt.skillName}</p>
            <p className="text-xs text-white/40">
              Attempt #{attempt.attemptNumber} · {formatDate(attempt.date)}
            </p>
          </div>
          <Badge
            size="sm"
            variant={attempt.passed ? 'success-light' : 'destructive-light'}
            radius="full"
          >
            {attempt.passed ? 'Passed' : 'Failed'}
          </Badge>
        </div>
      ))}
    </div>
  )
}

// ─── Submissions Tab ──────────────────────────────────────────────────────────

function SubmissionsTab({ internId }: { internId: string }) {
  const { submissions, isLoading } = useInternSubmissions(internId)

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
        ))}
      </div>
    )
  }

  if (submissions.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-white/40">No submissions yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2 p-4">
      {submissions.map((sub) => {
        const { variant, label } = submissionStatusBadge(sub.status)
        const link = sub.repoLink ?? sub.externalLink

        return (
          <div
            key={sub.id}
            className="rounded-xl border border-white/8 bg-white/3 px-4 py-3 space-y-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-white">{sub.skillName}</p>
                  <Badge size="sm" variant="outline" radius="full" className="text-white/40">
                    {sub.submissionType}
                  </Badge>
                  <Badge size="sm" variant={variant} radius="full">{label}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-white/40">
                  Attempt #{sub.attemptNumber} · {formatDate(sub.submittedAt)}
                </p>
              </div>
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex shrink-0 items-center gap-1 text-xs text-blue-400 hover:underline"
                >
                  Open <ExternalLink className="size-3" />
                </a>
              )}
            </div>
            {sub.tlFeedback && (
              <p className="rounded-lg bg-white/4 px-3 py-2 text-xs text-white/60 border border-white/6">
                <span className="font-medium text-white/40">Your feedback: </span>
                {sub.tlFeedback}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Tutor Activity Tab ───────────────────────────────────────────────────────

function TutorActivityTab({ internId }: { internId: string }) {
  const { activity, isLoading } = useInternTutorActivity(internId)

  if (isLoading) {
    return (
      <div className="space-y-3 p-4">
        <div className="flex gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-16 flex-1 rounded-xl bg-white/5" />
          ))}
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl bg-white/5" />
        ))}
      </div>
    )
  }

  if (!activity) return null

  return (
    <div className="space-y-4 p-4">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        {([
          { label: 'All Time', value: activity.totalAllTime },
          { label: 'Today', value: activity.totalToday },
        ] as const).map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/8 bg-white/3 px-4 py-3 text-center">
            <p className="text-2xl font-semibold text-white">{stat.value}</p>
            <p className="mt-0.5 text-xs text-white/40">{stat.label} questions</p>
          </div>
        ))}
      </div>

      {/* Recent questions */}
      {activity.recentQuestions.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-white/40">No tutor questions yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-white/30">Recent Questions</p>
          {activity.recentQuestions.map((q) => (
            <div key={q.id} className="rounded-xl border border-white/8 bg-white/3 px-4 py-3">
              <p className="text-sm text-white/80 line-clamp-2">{q.questionText}</p>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-white/35">
                {q.skillName && <span>{q.skillName}</span>}
                <span>·</span>
                <span>{relativeTime(q.askedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Notes Tab ────────────────────────────────────────────────────────────────

function NotesTab({ internId }: { internId: string }) {
  const { content: savedContent, isLoading } = useInternTlNote(internId)
  const save = useSaveInternTlNote(internId)
  const [content, setContent] = useState('')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initialised = useRef(false)

  useEffect(() => {
    if (!isLoading && !initialised.current) {
      setContent(savedContent)
      initialised.current = true
    }
  }, [isLoading, savedContent])

  function handleChange(value: string) {
    setContent(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      save.mutate(value, { onSuccess: () => setLastSaved(new Date()) })
    }, 800)
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <Skeleton className="h-48 w-full rounded-xl bg-white/5" />
      </div>
    )
  }

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-500/6 px-4 py-2.5">
        <p className="text-xs text-blue-300/80">
          These notes are private and never visible to this intern.
        </p>
        {save.isPending && <Loader2 className="size-3.5 animate-spin text-white/40" />}
        {!save.isPending && lastSaved && (
          <span className="text-[11px] text-white/30">Saved {relativeTime(lastSaved.toISOString())}</span>
        )}
      </div>
      <Textarea
        value={content}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Write private notes about this intern…"
        rows={12}
        className="resize-none font-mono text-sm"
      />
    </div>
  )
}

// ─── Intern Profile Page ──────────────────────────────────────────────────────

export function InternProfilePage({ internId }: { internId: string }) {
  const [activeTab, setActiveTab] = useState('progress')

  return (
    <div className="flex h-full flex-col">
      {/* Back nav */}
      <div className="border-b border-white/6 px-4 py-2">
        <Link
          to="/dashboard/interns"
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors w-fit"
        >
          <ChevronLeft className="size-3.5" />
          All Interns
        </Link>
      </div>

      {/* Profile header */}
      <ProfileHeader internId={internId} />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-white/8">
          <TabsList variant="line" className="h-10 w-full justify-start rounded-none bg-transparent px-5 gap-0">
            {([
              { value: 'progress', label: 'Progress' },
              { value: 'quiz-results', label: 'Quiz Results' },
              { value: 'submissions', label: 'Submissions' },
              { value: 'tutor', label: 'AI Tutor' },
              { value: 'notes', label: 'Notes' },
            ] as const).map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-full rounded-none px-3 text-xs font-medium text-white/40 data-active:bg-transparent data-active:text-white data-active:shadow-none"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="flex-1 overflow-y-auto">
          <TabsContent value="progress" className="mt-0 h-full">
            <ProgressTab internId={internId} />
          </TabsContent>
          <TabsContent value="quiz-results" className="mt-0">
            <QuizResultsTab internId={internId} />
          </TabsContent>
          <TabsContent value="submissions" className="mt-0">
            <SubmissionsTab internId={internId} />
          </TabsContent>
          <TabsContent value="tutor" className="mt-0">
            <TutorActivityTab internId={internId} />
          </TabsContent>
          <TabsContent value="notes" className="mt-0">
            <NotesTab internId={internId} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
