import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { SkillProgressStatus } from '@/lib/constants/enums'
import { cn } from '@/lib/utils'
import { BookOpen, Clock, MessageSquare, Star, Trophy } from 'lucide-react'

type CompletionType = 'quiz' | 'code' | 'written' | 'self_mark'

interface SkillDetailHeaderProps {
  skillName: string
  weekNumber: number
  priority: 'core' | 'supplementary'
  completionType: CompletionType
  estimatedHours: string
  status: SkillProgressStatus
  score?: number | null
  completedAt?: string | null
  tlNote?: string | null
}

const COMPLETION_LABELS: Record<CompletionType, string> = {
  quiz: 'Quiz',
  code: 'Code Submission',
  written: 'Written Submission',
  self_mark: 'Self-mark',
}

const STATUS_CONFIG: Record<
  SkillProgressStatus,
  { label: string; className: string }
> = {
  not_started: { label: 'Not Started', className: 'border-border text-muted-foreground' },
  lesson_not_generated: { label: 'Not Started', className: 'border-border text-muted-foreground' },
  lesson_generating: { label: 'Generating Lesson', className: 'border-blue-400/50 text-blue-500 bg-blue-500/10' },
  lesson_ready: { label: 'Lesson Ready', className: 'border-blue-400/50 text-blue-500 bg-blue-500/10' },
  in_progress: { label: 'In Progress', className: 'border-blue-400/50 text-blue-500 bg-blue-500/10' },
  pending_review: { label: 'Pending Review', className: 'border-amber-400/50 text-amber-600 bg-amber-500/10' },
  completed: { label: 'Completed', className: 'border-green-400/50 text-green-600 bg-green-500/10' },
  stuck: { label: 'Stuck', className: 'border-destructive/50 text-destructive bg-destructive/10' },
  overridden: { label: 'Overridden', className: 'border-border text-muted-foreground' },
}

export function SkillDetailHeader({
  skillName,
  weekNumber,
  priority,
  completionType,
  estimatedHours,
  status,
  score,
  completedAt,
  tlNote,
}: SkillDetailHeaderProps) {
  const hours = parseFloat(estimatedHours)
  const statusConfig = STATUS_CONFIG[status] ?? STATUS_CONFIG.not_started
  const completedDate = completedAt
    ? new Date(completedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : null

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight">{skillName}</h1>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1 text-muted-foreground">
            Week {weekNumber}
          </Badge>

          {priority === 'core' ? (
            <Badge className="gap-1 bg-primary/10 text-primary border-primary/20 border">
              <Star className="size-3 fill-current" />
              Core
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground">
              Supplementary
            </Badge>
          )}

          <Badge variant="outline" className="gap-1 text-muted-foreground">
            <BookOpen className="size-3" />
            {COMPLETION_LABELS[completionType]}
          </Badge>

          <Badge variant="outline" className="gap-1 text-muted-foreground">
            <Clock className="size-3" />
            {hours % 1 === 0 ? hours : hours.toFixed(1)}h
          </Badge>

          <Badge
            variant="outline"
            className={cn('border', statusConfig.className)}
          >
            {statusConfig.label}
          </Badge>
        </div>

        {status === 'completed' && (completedDate || score != null) && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <Trophy className="size-4" />
            <span>
              Completed{completedDate ? ` on ${completedDate}` : ''}
              {score != null ? ` · Score: ${score}%` : ''}
            </span>
          </div>
        )}
      </div>

      {tlNote && (
        <>
          <Separator />
          <div className="rounded-lg border-l-4 border-primary bg-primary/5 px-4 py-3">
            <div className="flex items-start gap-2">
              <MessageSquare className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-primary">Note from your Team Lead</p>
                <p className="text-sm text-foreground/80">{tlNote}</p>
              </div>
            </div>
          </div>
        </>
      )}

      <Separator />
    </div>
  )
}
