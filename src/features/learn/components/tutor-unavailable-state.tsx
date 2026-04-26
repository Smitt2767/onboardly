import { WrenchIcon } from 'lucide-react'

export function TutorUnavailableState() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted/50">
        <WrenchIcon className="size-5 text-muted-foreground/50" strokeWidth={1.5} />
      </div>
      <p className="text-sm font-medium text-muted-foreground">AI Tutor temporarily unavailable</p>
      <p className="max-w-xs text-xs text-muted-foreground/60">
        Your Team Lead has been notified. Check back in a few minutes.
      </p>
    </div>
  )
}
