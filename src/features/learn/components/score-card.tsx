import { SparklesIcon } from 'lucide-react'

interface ScoreCardProps {
  totalPoints: number
}

export function ScoreCard({ totalPoints }: ScoreCardProps) {
  return (
    <div className="border-border/60 bg-card rounded-2xl border p-5">
      <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-widest uppercase">
        Your Score
      </p>
      <div className="flex items-center gap-2">
        <SparklesIcon className="text-primary size-5" strokeWidth={2} />
        <span className="text-foreground text-2xl font-bold">{totalPoints} pts</span>
      </div>
    </div>
  )
}
