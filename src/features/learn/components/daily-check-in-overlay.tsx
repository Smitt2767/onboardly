import { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useSubmitCheckIn } from '../hooks/use-submit-check-in'
import { useSkipCheckIn } from '../hooks/use-skip-check-in'

type Mood = 'lost' | 'getting_there' | 'confident' | 'flying'

const MOODS: { value: Mood; emoji: string; label: string }[] = [
  { value: 'lost', emoji: '😰', label: 'Lost' },
  { value: 'getting_there', emoji: '😐', label: 'Getting there' },
  { value: 'confident', emoji: '😊', label: 'Confident' },
  { value: 'flying', emoji: '🚀', label: 'Flying' },
]

interface DailyCheckInOverlayProps {
  internName: string
  consecutiveSkips: number
}

export function DailyCheckInOverlay({ internName, consecutiveSkips }: DailyCheckInOverlayProps) {
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null)
  const [blocker, setBlocker] = useState('')

  const submitMutation = useSubmitCheckIn()
  const skipMutation = useSkipCheckIn()

  const firstName = internName.split(' ')[0]
  const isPending = submitMutation.isPending || skipMutation.isPending

  function handleDone() {
    if (!selectedMood) return
    submitMutation.mutate({ mood: selectedMood, blocker: blocker.trim() || undefined })
  }

  function handleSkip() {
    skipMutation.mutate()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      {/* Card */}
      <div className="border-border/60 bg-card relative w-full max-w-lg rounded-2xl border p-8 shadow-2xl">
        <h2 className="text-foreground mb-1 text-xl font-bold">
          Good morning {firstName} 👋
        </h2>
        <p className="text-muted-foreground mb-6 text-sm">
          Quick check-in — how are you feeling today?
        </p>

        {/* Mood cards */}
        <div className="mb-6 grid grid-cols-4 gap-2.5">
          {MOODS.map((m) => (
            <button
              key={m.value}
              type="button"
              disabled={isPending}
              onClick={() => setSelectedMood(m.value)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all duration-150',
                selectedMood === m.value
                  ? 'border-primary bg-primary/10 ring-2 ring-primary/40'
                  : 'border-border/60 bg-background hover:border-primary/40 hover:bg-primary/5',
              )}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-foreground text-xs font-medium leading-tight">{m.label}</span>
            </button>
          ))}
        </div>

        {/* Blocker input */}
        <div className="mb-6">
          <Input
            disabled={isPending}
            placeholder="Anything blocking you today? (optional)"
            value={blocker}
            onChange={(e) => setBlocker(e.target.value)}
            className="text-sm"
          />
        </div>

        {/* Skip nudge */}
        {consecutiveSkips >= 3 && (
          <p className="text-muted-foreground mb-4 rounded-lg bg-amber-500/10 p-3 text-center text-xs">
            Quick check-ins help your team lead support you better — takes 5 seconds.
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            className="flex-1"
            disabled={!selectedMood || isPending}
            onClick={handleDone}
          >
            {submitMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Done
          </Button>
          <Button
            variant="outline"
            disabled={isPending}
            onClick={handleSkip}
          >
            {skipMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Skip
          </Button>
        </div>
      </div>
    </div>
  )
}
