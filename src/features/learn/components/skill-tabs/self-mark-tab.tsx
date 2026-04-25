import { CheckCircle } from 'lucide-react'

interface SelfMarkTabProps {
  skillId: string
  skillName: string
  isCompleted: boolean
}

export function SelfMarkTab({ skillId, skillName, isCompleted }: SelfMarkTabProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
        <CheckCircle className="size-7 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-foreground">Mark Complete — Coming in Phase 2</p>
        {isCompleted && (
          <p className="text-sm text-green-600">You've already marked this skill as complete.</p>
        )}
      </div>
    </div>
  )
}
