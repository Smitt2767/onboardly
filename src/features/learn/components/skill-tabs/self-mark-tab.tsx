import { Button } from '@/components/ui/button'
import { markSelfCompleteFn } from '@/features/learning/functions/mark-self-complete'
import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'

interface SelfMarkTabProps {
  skillId: string
  skillName: string
  isCompleted: boolean
}

export function SelfMarkTab({ skillId, skillName, isCompleted }: SelfMarkTabProps) {
  const queryClient = useQueryClient()
  const [confirming, setConfirming] = useState(false)

  const markMutation = useMutation({
    mutationFn: () => markSelfCompleteFn({ data: { skillId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skill-detail', skillId] })
      setConfirming(false)
    },
  })

  if (isCompleted) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20 p-5 flex items-start gap-3">
        <CheckCircle2 className="size-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-green-700 dark:text-green-400">
            You've marked this skill as complete ✓
          </p>
          <p className="text-sm text-green-700/80 dark:text-green-500 mt-0.5">
            Great work — keep it up.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
        <CheckCircle2 className="size-8 text-primary" />
      </div>

      <div className="space-y-2 max-w-xs">
        <p className="font-medium text-foreground">Mark this skill as complete</p>
        <p className="text-sm text-muted-foreground">
          Self-mark skills are based on your own judgement. Only mark complete if you genuinely
          feel ready.
        </p>
      </div>

      {!confirming ? (
        <Button onClick={() => setConfirming(true)}>Mark as Complete</Button>
      ) : (
        <div className="rounded-xl border border-border/60 bg-muted/20 p-5 space-y-4 text-left max-w-sm w-full">
          <div className="space-y-1">
            <p className="font-medium text-foreground text-sm">
              Mark "{skillName}" as complete?
            </p>
            <p className="text-xs text-muted-foreground">This cannot be undone.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirming(false)}
              disabled={markMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => markMutation.mutate()}
              disabled={markMutation.isPending}
            >
              {markMutation.isPending ? 'Marking…' : 'Confirm'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
