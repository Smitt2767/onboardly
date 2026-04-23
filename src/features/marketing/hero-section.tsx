import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ArrowRight, BookOpen, CheckCircle2, Sparkles, Users, Zap } from 'lucide-react'
import { useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

gsap.registerPlugin(useGSAP)

const LESSONS = [
  { name: 'React Component Architecture', progress: 85 },
  { name: 'Git Branching & Code Review', progress: 100 },
  { name: 'Internal API Conventions', progress: 40 },
]

const STATS = [
  { label: 'Interns onboarded', value: '847', icon: Users },
  { label: 'Lessons generated', value: '12k+', icon: BookOpen },
  { label: 'Avg. setup time', value: '< 1hr', icon: Zap },
]

const TRUST = [
  { label: 'No prompts needed', icon: Sparkles },
  { label: 'Works for any stack', icon: CheckCircle2 },
  { label: 'Setup in minutes', icon: Zap },
]

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.from('.hero-eyebrow', { y: 14, autoAlpha: 0, duration: 0.55 })
          .from('.hero-heading', { y: 22, autoAlpha: 0, duration: 0.65 }, '-=0.3')
          .from('.hero-sub', { y: 14, autoAlpha: 0, duration: 0.55 }, '-=0.35')
          .from('.hero-cta', { y: 14, autoAlpha: 0, duration: 0.5 }, '-=0.3')
          .from('.hero-trust', { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.07 }, '-=0.25')

        // Card entrance from right
        tl.from(cardRef.current, { x: 48, autoAlpha: 0, duration: 0.75, ease: 'power2.out' }, 0.15)
          .from('.card-row', { y: 14, autoAlpha: 0, duration: 0.45, stagger: 0.09, ease: 'power2.out' }, 0.5)

        // Continuous gentle float on the card
        gsap.to(cardRef.current, {
          y: -12,
          duration: 3.2,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      })

      // Reduced motion: just fade in
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.from(
          ['.hero-eyebrow', '.hero-heading', '.hero-sub', '.hero-cta', '.hero-trust', cardRef.current],
          { autoAlpha: 0, duration: 0.4, stagger: 0.08 },
        )
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Hero"
      className="relative flex min-h-dvh items-center overflow-hidden"
    >
      {/* Dot grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:radial-gradient(circle,oklch(1_0_0/5%)_1px,transparent_1px)] [background-size:26px_26px]"
      />

      {/* Glow — top-left */}
      <div
        aria-hidden="true"
        className="absolute -left-40 top-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-primary/15 blur-[130px]"
      />

      {/* Glow — bottom-right */}
      <div
        aria-hidden="true"
        className="absolute -right-40 bottom-1/4 -z-10 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[110px]"
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_420px] lg:gap-16 xl:gap-20">

          {/* ── Left: copy ── */}
          <div className="flex flex-col">
            {/* Eyebrow */}
            <div className="hero-eyebrow mb-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest text-primary uppercase">
                <Sparkles className="size-3" aria-hidden="true" />
                Intern onboarding, reimagined
              </span>
            </div>

            {/* Heading — tighter, more premium */}
            <h1 className="hero-heading mb-5 text-[2.6rem] font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl">
              Stop repeating
              <br />
              yourself to every
              <br />
              <span className="text-primary">new intern.</span>
            </h1>

            {/* Sub */}
            <p className="hero-sub mb-8 max-w-md text-base leading-relaxed text-muted-foreground sm:text-[17px]">
              Upload your team's docs once. Onboardly generates a personalized AI learning path — lessons, quizzes, and progress tracking — for every hire.
            </p>

            {/* CTAs */}
            <div className="hero-cta flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-11 px-6 text-sm font-semibold">
                <Link to={'/signup' as any}>
                  Get Started Free
                  <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="h-11 px-5 text-sm text-muted-foreground hover:text-foreground"
              >
                <Link to={'#how-it-works' as any}>See how it works</Link>
              </Button>
            </div>

            {/* Trust signals */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
              {TRUST.map(({ label, icon: Icon }) => (
                <div key={label} className="hero-trust flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Icon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: floating product card ── */}
          <div ref={cardRef} className="hidden lg:block">
            <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-2xl backdrop-blur-md">

              {/* Card header */}
              <div className="card-row mb-4 flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">Onboarding Plan</p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">React Intern · Week 1</p>
                </div>
                <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  In Progress
                </span>
              </div>

              {/* Lesson progress list */}
              <div className="space-y-3.5">
                {LESSONS.map((lesson) => (
                  <div key={lesson.name} className="card-row">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground">{lesson.name}</span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {lesson.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${lesson.progress}%` }}
                        role="progressbar"
                        aria-valuenow={lesson.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={lesson.name}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Divider */}
              <div className="my-4 border-t border-border/60" />

              {/* Stats grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {STATS.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="card-row rounded-xl bg-muted/50 px-3 py-3 text-center"
                  >
                    <Icon className="mx-auto mb-1.5 size-4 text-primary" aria-hidden="true" />
                    <p className="text-sm font-bold tabular-nums text-foreground">{value}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>

              {/* AI notification badge */}
              <div className="card-row mt-4 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15">
                  <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">AI generated 3 new lessons</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                    From your uploaded architecture docs · just now
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
