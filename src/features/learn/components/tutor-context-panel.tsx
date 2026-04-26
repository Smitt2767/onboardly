import { cn } from '@/lib/utils'
import { BookOpenIcon } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

const GENERIC_PROMPTS = [
  'What tools does this team use?',
  'Explain the PR process',
  'What are the coding standards here?',
  'How is code reviewed?',
]

function getSkillPrompts(skillName: string) {
  return [
    `Explain the core concepts of ${skillName}`,
    `What common mistakes should I avoid with ${skillName}?`,
    `Give me a hands-on exercise for ${skillName}`,
    `How does ${skillName} fit into the team's workflow?`,
  ]
}

interface TutorContextPanelProps {
  skillId?: string
  skillName?: string
  messagesUsed: number
  limit: number
  internName: string
  deptName?: string
  onQuickPrompt: (text: string) => void
}

export function TutorContextPanel({
  skillId,
  skillName,
  messagesUsed,
  limit,
  deptName,
  onQuickPrompt,
}: TutorContextPanelProps) {
  const usagePercent = Math.min(100, (messagesUsed / limit) * 100)
  const prompts = skillId && skillName ? getSkillPrompts(skillName) : GENERIC_PROMPTS

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      {skillId && skillName && (
        <div className="rounded-xl border border-border/60 bg-card p-4">
          <p className="mb-1 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Current Skill
          </p>
          <p className="text-sm font-semibold text-foreground">{skillName}</p>
          <p className="mt-1 text-xs text-muted-foreground">Tutor is focused on this skill's context</p>
        </div>
      )}

      {deptName && (
        <div className="rounded-xl border border-border/60 bg-card p-4">
          <div className="mb-2 flex items-center gap-2">
            <BookOpenIcon className="size-3.5 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              Knowledge Base
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Tutor has access to {deptName}'s uploaded documentation.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-border/60 bg-card p-4">
        <p className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Quick Prompts
        </p>
        <div className="flex flex-col gap-1.5">
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => onQuickPrompt(p)}
              className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted/60"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card p-4">
        <p className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Usage Today
        </p>
        <Progress
          value={usagePercent}
          className={cn(
            'h-1.5',
            usagePercent >= 100 ? '[&>div]:bg-destructive' : usagePercent >= 80 ? '[&>div]:bg-amber-500' : '',
          )}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          {messagesUsed} / {limit} messages used
        </p>
      </div>
    </div>
  )
}
