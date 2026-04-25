import { Bot } from 'lucide-react'

interface TutorTabProps {
  skillId: string
  skillName: string
}

export function TutorTab({ skillId, skillName }: TutorTabProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
        <Bot className="size-7 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-foreground">Ask AI Tutor — Coming in Phase 4</p>
        <p className="text-sm text-muted-foreground">
          Inline chat scoped to {skillName}. Answered using your team's documentation only.
        </p>
      </div>
    </div>
  )
}
