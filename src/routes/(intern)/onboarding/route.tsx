import { useGSAP } from '@gsap/react'
import {
  ArtificialIntelligence01Icon,
  Edit01Icon,
  Logout01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Link, Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { gsap } from 'gsap'
import { useRef } from 'react'

import Logo from '@/components/icons/logo'
import { Badge } from '@/components/reui/badge'
import { getCurriculumJobStatusFn } from '@/features/curriculum/functions/get-curriculum-job-status'
import { useLogout } from '@/features/auth/hooks/use-logout'
import { cn } from '@/lib/utils'

gsap.registerPlugin(useGSAP)

export const Route = createFileRoute('/(intern)/onboarding')({
  beforeLoad: async () => {
    const result = await getCurriculumJobStatusFn()
    if (result.data.job?.status === 'complete') {
      throw redirect({ to: '/learn' })
    }
  },
  component: OnboardingLayout,
})

const STEPS = [
  {
    path: '/onboarding',
    title: 'Intake Form',
    description: 'Your experience & goals',
    icon: Edit01Icon,
  },
  {
    path: '/onboarding/pending',
    title: 'Your Learning Path',
    description: 'AI builds your curriculum',
    icon: ArtificialIntelligence01Icon,
  },
]

function getStepIndex(pathname: string) {
  if (pathname.startsWith('/onboarding/pending')) return 1
  return 0
}

function OnboardingLayout() {
  const router = useRouterState()
  const currentIndex = getStepIndex(router.location.pathname)
  const containerRef = useRef<HTMLDivElement>(null)
  const logout = useLogout()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.from('.onboarding-left', { x: -40, autoAlpha: 0, duration: 0.7 })
          .from('.onboarding-right', { x: 30, autoAlpha: 0, duration: 0.65 }, '-=0.45')
          .from(
            '.onboarding-step-item',
            { x: -20, autoAlpha: 0, duration: 0.4, stagger: 0.1 },
            '-=0.4',
          )
          .from('.onboarding-right-header', { y: -16, autoAlpha: 0, duration: 0.45 }, '-=0.5')
          .from('.onboarding-right-content', { y: 20, autoAlpha: 0, duration: 0.45 }, '-=0.3')

        gsap.to('.onboarding-orb-1', {
          scale: 1.18,
          duration: 5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
        gsap.to('.onboarding-orb-2', {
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
            '.onboarding-left',
            '.onboarding-right',
            '.onboarding-step-item',
            '.onboarding-right-header',
            '.onboarding-right-content',
          ],
          { autoAlpha: 0, duration: 0.3, stagger: 0.05 },
        )
      })
    },
    { scope: containerRef },
  )

  const currentStep = STEPS[currentIndex]
  const completedCount = currentIndex + 1

  return (
    <div ref={containerRef} className="bg-background flex h-dvh overflow-hidden">
      {/* ───────── LEFT PANEL ───────── */}
      <aside
        className="onboarding-left relative hidden w-[340px] shrink-0 flex-col overflow-hidden border-r border-white/8 lg:flex xl:w-[380px]"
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
        <div className="onboarding-orb-1 bg-primary pointer-events-none absolute top-1/3 -left-24 h-[380px] w-[380px] rounded-full opacity-20 blur-[120px]" />
        <div className="onboarding-orb-2 bg-primary pointer-events-none absolute -right-16 bottom-1/4 h-[280px] w-[280px] rounded-full opacity-10 blur-[100px]" />

        <div className="relative z-10 flex h-full flex-col p-8 xl:p-10">
          {/* Logo */}
          <Link to="/" className="mb-10 select-none" tabIndex={-1}>
            <Logo className="h-6 w-auto text-white" />
          </Link>

          {/* Heading */}
          <div className="mb-8">
            <div className="border-primary/30 bg-primary/10 text-primary mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold tracking-widest uppercase">
              Your onboarding
            </div>
            <h1 className="text-xl leading-snug font-bold tracking-tight text-white">
              Welcome aboard
              <br />
              <span className="text-muted-foreground text-base font-normal">
                Just two steps to get started.
              </span>
            </h1>
          </div>

          {/* Steps list */}
          <nav className="flex flex-1 flex-col gap-1" aria-label="Onboarding steps">
            {STEPS.map((step, index) => {
              const isActive = index === currentIndex
              const isCompleted = index < currentIndex
              const isInactive = index > currentIndex

              return (
                <div
                  key={step.path}
                  className={cn(
                    'onboarding-step-item relative flex items-start gap-3.5 rounded-xl border px-3 py-3',
                    isActive ? 'bg-primary/12 border-primary/25' : 'border-transparent',
                  )}
                >
                  {/* Vertical connector */}
                  {index < STEPS.length - 1 && (
                    <div
                      className={cn(
                        'absolute top-[46px] -bottom-5 left-[28px] w-px',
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

          {/* Logout */}
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="mt-3 flex w-full items-center gap-2.5 rounded-xl border border-white/8 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/50 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:pointer-events-none disabled:opacity-50"
          >
            <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} className="size-4 shrink-0" />
            {logout.isPending ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* ───────── RIGHT PANEL ───────── */}
      <div className="onboarding-right flex min-w-0 flex-1 flex-col">
        {/* Mobile logo bar */}
        <div className="flex items-center justify-between border-b border-white/8 px-6 py-4 lg:hidden">
          <Link to="/" className="select-none">
            <Logo className="h-6 w-auto text-white" />
          </Link>
          <span className="text-xs font-medium text-white/55">
            Step {currentIndex + 1} of {STEPS.length}
          </span>
        </div>

        {/* Step header */}
        <div className="onboarding-right-header border-b border-white/6 px-8 py-6">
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
        <div className="onboarding-right-content flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
