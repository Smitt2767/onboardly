'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, ChevronDown, Info, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { triggerSkillTreeGenerationFn } from '@/features/skills/functions/trigger-skill-tree-generation'
import { useSkillTreeGenerationJob } from '@/features/skills/hooks/use-skill-tree-generation-job'
import { env } from '@/lib/env/client'
import type { GeneratedSkillTree } from '@/lib/inngest/functions/skill-tree-generate'

import demoPrompts from '../../../../demo/skill-tree-prompts.json'

type LocalCategory = {
  _id: string
  name: string
  colour: string
  skills: Array<{
    _id: string
    name: string
    description: string
    estimatedHours: number | ''
    completionType: 'quiz' | 'code' | 'written' | 'self_mark'
    tlNote: string
  }>
}

type Props = {
  onGenerated: (categories: LocalCategory[]) => void
  onClear: () => void
}

function mapResultToLocalCategories(result: GeneratedSkillTree): LocalCategory[] {
  return result.categories.map((cat) => ({
    _id: crypto.randomUUID(),
    name: cat.name,
    colour: cat.colour,
    skills: cat.skills.map((s) => ({
      _id: crypto.randomUUID(),
      name: s.name,
      description: s.description,
      estimatedHours: s.estimatedHours,
      completionType: s.completionType,
      tlNote: '',
    })),
  }))
}

const PROMPT_GUIDE = `How to write a great prompt

• Team: What department or team is this for?
  e.g. "Frontend Engineering team"

• Duration: How many weeks is the internship?
  e.g. "2 weeks"

• Stack / topics: What should interns learn?
  e.g. "HTML, CSS, JavaScript, React, Git"

• Intern level: What's their starting point?
  e.g. "no prior web experience" or "knows basic Python"

• Assessment style: How do you prefer to evaluate?
  e.g. "mostly quizzes and hands-on code tasks"

• Team context (optional): Anything specific to your workflow?
  e.g. "we use GitHub PR-based code review"

Example prompt:
"We're a 2-week Frontend Engineering internship.
Interns learn HTML, CSS, JS, and React from scratch.
They have basic programming knowledge but no web
experience. We prefer code submissions and quizzes.
We use GitHub for all code review."`

export function SkillTreeGenerationPanel({ onGenerated, onClear }: Props) {
  const [prompt, setPrompt] = useState('')
  const [jobId, setJobId] = useState<string | null>(null)
  const [hasResult, setHasResult] = useState(false)
  const [isTriggering, setIsTriggering] = useState(false)

  const { data: queryData } = useSkillTreeGenerationJob(jobId)
  const job = queryData?.data.job
  const result = queryData?.data.result

  useEffect(() => {
    if (job?.status === 'complete' && result) {
      onGenerated(mapResultToLocalCategories(result))
      setHasResult(true)
    }
  }, [job?.status, result])

  async function handleGenerate() {
    if (!prompt.trim() || isTriggering) return
    setIsTriggering(true)
    setHasResult(false)
    try {
      const res = await triggerSkillTreeGenerationFn({ data: { prompt: prompt.trim() } })
      setJobId(res.data.jobId)
    } finally {
      setIsTriggering(false)
    }
  }

  function handleClear() {
    setPrompt('')
    setJobId(null)
    setHasResult(false)
    onClear()
  }

  function loadDemoPrompt(item: (typeof demoPrompts)[number]) {
    setPrompt(item.prompt)
    toast.success(`Loaded: ${item.label}`)
  }

  const isPending = job && (job.status === 'pending' || job.status === 'processing')
  const isFailed = job?.status === 'failed'
  const isExpired = job?.status === 'complete' && result === null
  const progress = job?.progress ?? 0

  return (
    <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Sparkles className="size-3.5 text-indigo-400/80 shrink-0" />
        <p className="text-[10px] font-semibold tracking-wider text-white/55 uppercase flex-1">
          AI Generate
        </p>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label="Prompt guide">
                <Info className="size-3.5 text-white/30 hover:text-white/60 transition-colors" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs whitespace-pre-wrap text-[11px]">
              {PROMPT_GUIDE}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <p className="text-xs text-white/40">
        Describe your team and what interns should learn
      </p>

      {/* Textarea */}
      <Textarea
        rows={4}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="We're a 2-week Frontend Engineering internship. Interns learn HTML, CSS, JS, and React from scratch. They have basic programming knowledge but no web experience. We prefer code submissions and quizzes."
        disabled={!!isPending}
        className="resize-none text-sm"
      />

      {/* Actions */}
      <div className="flex items-center gap-2">
        {env.VITE_APP_TEST_MODE && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm" disabled={!!isPending}>
                Load prompt
                <ChevronDown className="size-3 ml-1 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              {demoPrompts.map((item) => (
                <DropdownMenuItem key={item.id} onSelect={() => loadDemoPrompt(item)} className="whitespace-nowrap">
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={handleClear}
          disabled={!!isPending}
        >
          Clear
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={handleGenerate}
          disabled={!prompt.trim() || !!isPending || isTriggering}
        >
          {hasResult ? 'Regenerate →' : 'Generate →'}
        </Button>
      </div>

      {/* Progress */}
      {isPending && (
        <div className="space-y-1.5">
          <Progress value={progress} className="h-1.5" />
          <p className="text-[11px] text-white/40">{job.step ?? 'Working…'}</p>
        </div>
      )}

      {/* Failed */}
      {isFailed && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/8 p-3">
          <AlertTriangle className="size-3.5 shrink-0 text-red-400/70 mt-0.5" />
          <p className="text-[12px] text-red-400/80">
            Generation failed: {job.errorMessage ?? 'Unknown error'}. Try regenerating.
          </p>
        </div>
      )}

      {/* Expired */}
      {isExpired && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/8 p-3">
          <AlertTriangle className="size-3.5 shrink-0 text-amber-400/70 mt-0.5" />
          <p className="text-[12px] text-amber-400/80">
            Result expired — click Regenerate to try again.
          </p>
        </div>
      )}
    </div>
  )
}
