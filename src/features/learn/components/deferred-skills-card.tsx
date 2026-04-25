import { Clock } from 'lucide-react'

import { Separator } from '@/components/ui/separator'

interface DeferredSkill {
  skillName: string
  reason: string
}

interface DeferredSkillsCardProps {
  skills: DeferredSkill[]
}

export function DeferredSkillsCard({ skills }: DeferredSkillsCardProps) {
  if (skills.length === 0) return null

  return (
    <div className="deferred-card rounded-2xl border border-border/60 bg-card p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Deferred Skills</h3>
          <p className="text-xs text-muted-foreground">
            These skills were excluded from your path to keep it focused.
          </p>
        </div>
      </div>

      <div className="space-y-0">
        {skills.map((skill, i) => (
          <div key={skill.skillName}>
            {i > 0 && <Separator className="my-2.5" />}
            <div className="flex items-start gap-3">
              <div className="mt-1.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/30" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{skill.skillName}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{skill.reason}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
