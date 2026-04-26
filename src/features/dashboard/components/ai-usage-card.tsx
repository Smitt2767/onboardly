import { Bot } from 'lucide-react'

type AiUsage = {
  questionsToday: number
  mostAskedTopic: string | null
}

export function AiUsageCard({ aiUsage }: { aiUsage: AiUsage }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-3">
      <div className="flex items-center gap-2 mb-3">
        <Bot className="size-3.5 text-white/30" />
        <p className="text-[10px] font-semibold uppercase tracking-wider text-white/30">
          AI Tutor Today
        </p>
      </div>
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-white/40">Questions asked</span>
          <span className="text-sm font-semibold tabular-nums text-white">
            {aiUsage.questionsToday}
          </span>
        </div>
        {aiUsage.mostAskedTopic && (
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs text-white/40 shrink-0">Top topic</span>
            <span className="truncate text-right text-xs text-white/60">
              {aiUsage.mostAskedTopic}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
