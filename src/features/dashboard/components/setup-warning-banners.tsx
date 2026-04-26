import { AlertTriangle } from 'lucide-react'
import { Link } from '@tanstack/react-router'

type SetupWarning = 'no_knowledge' | 'no_skills' | 'no_intake'

const WARNING_CONFIG: Record<SetupWarning, { label: string; cta: string; to: string }> = {
  no_knowledge: {
    label: 'No knowledge documents uploaded yet — AI tutoring won\'t work without context.',
    cta: 'Upload documents',
    to: '/dashboard/knowledge',
  },
  no_skills: {
    label: 'No skills defined — interns can\'t start learning without a skill tree.',
    cta: 'Add skills',
    to: '/dashboard/skills',
  },
  no_intake: {
    label: 'No intake form configured — interns can\'t complete onboarding.',
    cta: 'Set up intake form',
    to: '/dashboard/intake',
  },
}

export function SetupWarningBanners({ warnings }: { warnings: SetupWarning[] }) {
  if (warnings.length === 0) return null

  return (
    <div className="space-y-2">
      {warnings.map((w) => {
        const cfg = WARNING_CONFIG[w]
        return (
          <div
            key={w}
            className="flex items-center gap-3 rounded-lg border border-yellow-500/20 bg-yellow-500/8 px-4 py-2.5 text-sm"
          >
            <AlertTriangle className="size-4 shrink-0 text-yellow-400/80" />
            <span className="flex-1 text-yellow-200/70">{cfg.label}</span>
            <Link
              to={cfg.to}
              className="shrink-0 text-yellow-300 underline-offset-2 hover:underline"
            >
              {cfg.cta}
            </Link>
          </div>
        )
      })}
    </div>
  )
}
