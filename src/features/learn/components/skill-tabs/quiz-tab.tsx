import { HelpCircle } from 'lucide-react'

interface QuizTabProps {
  skillId: string
  quizAttemptCount: number
}

export function QuizTab({ skillId, quizAttemptCount }: QuizTabProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
        <HelpCircle className="size-7 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-foreground">Quiz — Coming in Phase 2</p>
        <p className="text-sm text-muted-foreground">
          5 questions · Passing score: 70%
          {quizAttemptCount > 0 && ` · ${quizAttemptCount} attempt${quizAttemptCount !== 1 ? 's' : ''} so far`}
        </p>
      </div>
    </div>
  )
}
