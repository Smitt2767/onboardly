import { useGSAP } from '@gsap/react'
import {
  ArtificialIntelligence01Icon,
  Building04Icon,
  CloudUploadIcon,
  Edit01Icon,
  HierarchySquare01Icon,
  Tick02Icon,
  UserAdd01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { gsap } from 'gsap'
import { Sparkles } from 'lucide-react'
import { useRef } from 'react'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

gsap.registerPlugin(useGSAP)

const STEPS = [
  {
    path: '/setup/department',
    title: 'Create Department',
    description: 'Name, type & description',
    icon: Building04Icon,
  },
  {
    path: '/setup/ai',
    title: 'Configure AI',
    description: 'Models & API keys',
    icon: ArtificialIntelligence01Icon,
  },
  {
    path: '/setup/knowledge',
    title: 'Upload Knowledge',
    description: 'Docs for the AI tutor',
    icon: CloudUploadIcon,
  },
  {
    path: '/setup/skills',
    title: 'Build Skill Tree',
    description: 'Skills & weekly categories',
    icon: HierarchySquare01Icon,
  },
  {
    path: '/setup/intake',
    title: 'Intake Form',
    description: 'Questions for interns',
    icon: Edit01Icon,
  },
  {
    path: '/setup/invite',
    title: 'Invite Interns',
    description: 'Share your invite link',
    icon: UserAdd01Icon,
  },
]

function getStepIndex(pathname: string) {
  const idx = STEPS.findIndex((s) => pathname.startsWith(s.path))
  return idx === -1 ? 0 : idx
}

export function SetupLayout() {
  const router = useRouterState()
  const currentIndex = getStepIndex(router.location.pathname)
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.from('.setup-left', { x: -40, autoAlpha: 0, duration: 0.7 })
          .from('.setup-right', { x: 30, autoAlpha: 0, duration: 0.65 }, '-=0.45')
          .from('.setup-step-item', { x: -20, autoAlpha: 0, duration: 0.4, stagger: 0.07 }, '-=0.4')
          .from('.setup-right-header', { y: -16, autoAlpha: 0, duration: 0.45 }, '-=0.5')
          .from('.setup-right-content', { y: 20, autoAlpha: 0, duration: 0.45 }, '-=0.3')
          .from('.setup-right-footer', { y: 16, autoAlpha: 0, duration: 0.35 }, '-=0.2')

        gsap.to('.setup-orb-1', {
          scale: 1.18,
          duration: 5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
        gsap.to('.setup-orb-2', {
          scale: 1.1,
          duration: 7,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: 2.5,
        })
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.from(
          [
            '.setup-left',
            '.setup-right',
            '.setup-step-item',
            '.setup-right-header',
            '.setup-right-content',
          ],
          { autoAlpha: 0, duration: 0.3, stagger: 0.05 },
        )
      })
    },
    { scope: containerRef },
  )

  const currentStep = STEPS[currentIndex]
  const completedCount = currentIndex

  return (
    <div ref={containerRef} className="bg-background flex h-dvh overflow-hidden">
      {/* ───────── LEFT PANEL ───────── */}
      <aside
        className="setup-left relative hidden w-[340px] shrink-0 flex-col overflow-hidden border-r border-white/8 lg:flex xl:w-[380px]"
        aria-hidden="true"
      >
        {/* Dot grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, oklch(1 0 0 / 9%) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        {/* Glow orbs */}
        <div className="setup-orb-1 bg-primary pointer-events-none absolute top-1/3 -left-24 h-[380px] w-[380px] rounded-full opacity-20 blur-[120px]" />
        <div className="setup-orb-2 bg-primary pointer-events-none absolute -right-16 bottom-1/4 h-[280px] w-[280px] rounded-full opacity-10 blur-[100px]" />

        <div className="relative z-10 flex h-full flex-col p-8 xl:p-10">
          {/* Logo */}
          <Link to="/" className="mb-10 select-none" tabIndex={-1}>
            <span className="text-lg font-bold tracking-tight text-white">
              Onboard<span className="text-primary">ly</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-8">
            <div className="border-primary/30 bg-primary/10 text-primary mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold tracking-widest uppercase">
              <Sparkles className="size-3" />
              Workspace setup
            </div>
            <h1 className="text-xl leading-snug font-bold tracking-tight text-white">
              Set up your department
              <br />
              <span className="text-muted-foreground text-base font-normal">
                Takes less than 10 minutes.
              </span>
            </h1>
          </div>

          {/* Steps list */}
          <nav className="flex flex-1 flex-col gap-1" aria-label="Setup steps">
            {STEPS.map((step, index) => {
              const isActive = index === currentIndex
              const isCompleted = index < currentIndex
              const isInactive = index > currentIndex

              return (
                <div
                  key={step.path}
                  className={cn(
                    'setup-step-item relative flex items-start gap-3.5 rounded-xl border px-3 py-3',
                    isActive ? 'bg-primary/12 border-primary/25' : 'border-transparent',
                  )}
                >
                  {/* Vertical connector — spans from bottom of indicator through gap to next item */}
                  {index < STEPS.length - 1 && (
                    <div
                      className={cn(
                        'absolute top-[46px] -bottom-8 left-[28px] w-px',
                        isCompleted ? 'bg-primary' : 'bg-white/10',
                      )}
                    />
                  )}

                  {/* Step indicator */}
                  <div
                    className={cn(
                      'relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300',
                      isCompleted || isActive
                        ? 'bg-primary text-white'
                        : 'border border-white/12 bg-white/7 text-white/50',
                    )}
                  >
                    {isCompleted ? (
                      <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-3.5" />
                    ) : (
                      <HugeiconsIcon
                        icon={step.icon}
                        strokeWidth={2}
                        className={cn('size-3.5', isInactive && 'opacity-40')}
                      />
                    )}
                  </div>

                  {/* Step info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold tracking-wider text-white/55 uppercase">
                        Step {index + 1}
                      </span>
                      {isActive && (
                        <Badge size="sm" variant="primary-light" className="text-[9px]">
                          In Progress
                        </Badge>
                      )}
                      {isCompleted && (
                        <Badge size="sm" variant="success-light" className="text-[9px]">
                          Done
                        </Badge>
                      )}
                    </div>
                    <p
                      className={cn(
                        'mt-0.5 text-sm leading-snug font-semibold',
                        isInactive ? 'text-white/45' : 'text-white',
                      )}
                    >
                      {step.title}
                    </p>
                    <p
                      className={cn(
                        'text-xs leading-snug',
                        isActive ? 'text-muted-foreground' : 'text-white/40',
                      )}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </nav>

          {/* Bottom progress summary */}
          <div className="mt-6 rounded-xl border border-white/8 bg-white/5 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted-foreground text-xs font-medium">Overall progress</span>
              <span className="text-primary text-xs font-semibold">
                {completedCount} of {STEPS.length} complete
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(completedCount / STEPS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* ───────── RIGHT PANEL ───────── */}
      <div className="setup-right flex min-w-0 flex-1 flex-col">
        {/* Mobile logo bar */}
        <div className="flex items-center justify-between border-b border-white/8 px-6 py-4 lg:hidden">
          <Link to="/" className="select-none">
            <span className="text-lg font-bold tracking-tight text-white">
              Onboard<span className="text-primary">ly</span>
            </span>
          </Link>
          <span className="text-xs font-medium text-white/55">
            Step {currentIndex + 1} of {STEPS.length}
          </span>
        </div>

        {/* Step header */}
        <div className="setup-right-header border-b border-white/6 px-8 pt-8 pb-5 sm:px-12 lg:px-14">
          <div className="mb-1 flex items-center gap-3">
            <div className="bg-primary/15 text-primary flex size-8 items-center justify-center rounded-full">
              {currentStep && (
                <HugeiconsIcon icon={currentStep.icon} strokeWidth={2} className="size-4" />
              )}
            </div>
            <span className="text-primary text-[11px] font-semibold tracking-widest uppercase">
              Step {currentIndex + 1} — {currentStep?.description}
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {currentStep?.title}
          </h2>
        </div>

        {/* Scrollable step content */}
        <div className="setup-right-content flex-1 overflow-y-auto px-8 py-8 sm:px-12 lg:px-14">
          <Outlet />
        </div>

        {/* Footer nav */}
        <div className="setup-right-footer bg-background/90 flex items-center justify-between border-t border-white/8 px-8 py-4 backdrop-blur-md sm:px-12 lg:px-14">
          <Button
            variant="outline"
            disabled={currentIndex === 0}
            className="border-white/10 text-white hover:bg-white/5 disabled:opacity-30"
            asChild={currentIndex > 0}
          >
            {currentIndex > 0 ? (
              <Link to={STEPS[currentIndex - 1]!.path}>Back</Link>
            ) : (
              <span>Back</span>
            )}
          </Button>

          {/* Step dots */}
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300 ease-out',
                  i <= currentIndex ? 'bg-primary' : 'bg-white/15',
                  i === currentIndex ? 'w-5' : 'w-1.5',
                )}
              />
            ))}
          </div>

          <Button className="bg-primary text-white" asChild={currentIndex < STEPS.length - 1}>
            {currentIndex < STEPS.length - 1 ? (
              <Link to={STEPS[currentIndex + 1]!.path}>Continue</Link>
            ) : (
              <span>Launch</span>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
