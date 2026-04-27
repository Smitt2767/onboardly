import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { Bot, Building2, ClipboardList, FileUp, GitBranch, UserPlus } from 'lucide-react'
import { type ElementType, useRef } from 'react'

gsap.registerPlugin(useGSAP)

interface Step {
  number: string
  Icon: ElementType
  name: string
  description: string
}

const STEPS: Step[] = [
  {
    number: '01',
    Icon: Building2,
    name: 'Create Department',
    description: 'Name your department and add a brief description of what your team does.',
  },
  {
    number: '02',
    Icon: Bot,
    name: 'Configure AI',
    description:
      'Connect your own AI provider key. Your docs and intern data never leave your account.',
  },
  {
    number: '03',
    Icon: FileUp,
    name: 'Upload Knowledge',
    description: 'Upload your team\'s docs, runbooks, wikis, and onboarding guides in any format.',
  },
  {
    number: '04',
    Icon: GitBranch,
    name: 'Build Skill Tree',
    description: 'Define the skills and knowledge areas every intern must master before they\'re ready.',
  },
  {
    number: '05',
    Icon: ClipboardList,
    name: 'Build Intake Form',
    description:
      'Create questions that capture each intern\'s background, goals, and daily availability.',
  },
  {
    number: '06',
    Icon: UserPlus,
    name: 'Invite Interns',
    description:
      'Generate a unique invite link. Share it — the AI does the rest, personalized for each person.',
  },
]

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef<HTMLDivElement>(null)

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
      gsap.from('.step-item', {
        y: 30,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.1,
        scrollTrigger: { trigger: stepsRef.current, start: 'top 80%', once: true },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-label="How it works"
      className="py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div ref={headerRef} className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
            The 6-step setup
          </span>
          <h2 className="font-heading mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            From zero to fully onboarding
            <br className="hidden sm:block" />
            in an afternoon.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            A guided one-time setup flow. Do it once, and the platform handles the rest
            indefinitely.
          </p>
        </div>

        {/* Steps timeline */}
        <div ref={stepsRef} className="relative mx-auto mt-20 max-w-2xl">
          {/* Vertical connector line */}
          <div
            aria-hidden="true"
            className="absolute left-5 top-0 h-full w-px -translate-x-1/2 bg-border"
          />

          {STEPS.map((step) => (
            <div key={step.number} className="step-item relative flex gap-6 pb-12 last:pb-0">
              {/* Icon badge */}
              <div className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                <step.Icon className="size-4 text-primary" />
              </div>

              {/* Step content */}
              <div className="flex flex-col pb-1">
                <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  {step.number}
                </span>
                <h3 className="font-heading mt-1 text-lg font-semibold text-foreground">
                  {step.name}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
