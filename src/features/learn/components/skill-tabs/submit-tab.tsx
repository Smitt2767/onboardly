import { FileText } from 'lucide-react'

type CompletionType = 'code' | 'written'

interface SubmitTabProps {
  skillId: string
  completionType: CompletionType
  latestSubmission: {
    status: string
    attemptNumber: number
    tlFeedback: string | null
    submittedAt: string
  } | null
}

export function SubmitTab({ skillId, completionType, latestSubmission }: SubmitTabProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
        <FileText className="size-7 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-foreground">
          {completionType === 'code' ? 'Code Submission' : 'Written Submission'} — Coming in Phase 2
        </p>
        {latestSubmission && (
          <p className="text-sm text-muted-foreground">
            Attempt {latestSubmission.attemptNumber} · {latestSubmission.status}
          </p>
        )}
      </div>
    </div>
  )
}
