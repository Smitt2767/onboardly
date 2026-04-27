import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { Briefcase, CheckCircle2, GraduationCap } from 'lucide-react'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

const TL_BULLETS = [
  'Create a department and configure your AI provider',
  'Upload your team\'s existing docs, runbooks, and wikis',
  'Build a skill tree of everything an intern needs to learn',
  'Design an intake form to understand each intern\'s background',
  'Generate an invite link — your one-time setup is done',
]

const INTERN_BULLETS = [
  'Joins via invite link — no separate signup page needed',
  'Completes an intake form about experience and daily schedule',
  'Receives a personalized learning plan, generated fresh for them',
  'Asks the AI tutor questions answered only from your team\'s docs',
  'Progresses through a structured skill tree at their own pace',
]

export function TwoWorldsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const tlCardRef = useRef<HTMLDivElement>(null)
  const internCardRef = useRef<HTMLDivElement>(null)

  useGSAP(
    async () => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      gsap.registerPlugin(ScrollTrigger)
      gsap.from(headerRef.current, {
        y: 30,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: headerRef.current, start: 'top 85%', once: true },
      })
      gsap.from(tlCardRef.current, {
        x: -60,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: tlCardRef.current, start: 'top 85%', once: true },
      })
      gsap.from(internCardRef.current, {
        x: 60,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: internCardRef.current, start: 'top 85%', once: true },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="product"
      aria-label="Two worlds"
      className="py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div ref={headerRef} className="mb-16 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Built for both sides of onboarding
          </span>
          <h2 className="font-heading mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Two worlds. One platform.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Onboardly serves two distinct users — and treats each experience separately.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* TL card */}
          <div
            ref={tlCardRef}
            className="flex flex-col gap-6 rounded-2xl border border-border border-t-primary bg-card p-8 [border-top-width:2px]"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Briefcase className="size-3" />
                Team Lead
              </span>
              <h3 className="font-heading text-2xl font-bold text-foreground">You set up once.</h3>
            </div>
            <ul className="space-y-3">
              {TL_BULLETS.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-sm text-muted-foreground">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Intern card */}
          <div
            ref={internCardRef}
            className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-8"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <GraduationCap className="size-3" />
                Intern
              </span>
              <h3 className="font-heading text-2xl font-bold text-foreground">
                They get a path built for them.
              </h3>
            </div>
            <ul className="space-y-3">
              {INTERN_BULLETS.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-sm text-muted-foreground">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
