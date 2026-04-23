import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  BarChart3,
  Brain,
  CheckSquare,
  MessageSquareText,
  RefreshCw,
} from 'lucide-react'
import { type ElementType, useRef } from 'react'

import { cn } from '@/lib/utils/cn'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface Feature {
  Icon: ElementType
  name: string
  description: string
  span?: string
  tall?: boolean
}

const FEATURES: Feature[] = [
  {
    Icon: Brain,
    name: 'Personalized Learning Paths',
    description:
      'Every intern gets a curriculum generated specifically for their background, experience level, and daily schedule — not a one-size-fits-all template.',
    span: 'md:col-span-2',
    tall: true,
  },
  {
    Icon: MessageSquareText,
    name: 'AI Tutor from Your Docs',
    description:
      "The AI tutor answers questions using only your team's uploaded knowledge base — not generic internet answers. Interns learn your way of working.",
    tall: true,
  },
  {
    Icon: RefreshCw,
    name: 'Daily Lesson Generation',
    description:
      "Each day's lessons are generated fresh, adapting to what the intern has already completed and how much time they have available.",
  },
  {
    Icon: BarChart3,
    name: 'Progress Tracking',
    description:
      "Team Leads see every intern's progress through the skill tree in real time — including mood check-ins and time spent per skill.",
  },
  {
    Icon: CheckSquare,
    name: 'Four Completion Types',
    description:
      'Quiz (AI-graded), Code Submission, Written Explanation, or Working Demo — each completion type is matched to the skill being assessed.',
  },
]

export function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.from(headerRef.current, {
        y: 30,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: headerRef.current, start: 'top 85%', once: true },
      })
      gsap.from('.feature-card', {
        y: 40,
        autoAlpha: 0,
        scale: 0.97,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.1,
        scrollTrigger: { trigger: gridRef.current, start: 'top 80%', once: true },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      aria-label="Features"
      className="py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div ref={headerRef} className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Built for real onboarding
          </span>
          <h2 className="font-heading mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Not just a course platform.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Built around the reality that every intern is different, and every team's knowledge is
            unique.
          </p>
        </div>

        {/* Bento grid */}
        <div
          ref={gridRef}
          className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {FEATURES.map((feature) => (
            <div
              key={feature.name}
              className={cn(
                'feature-card flex flex-col gap-4 rounded-2xl border border-border bg-card p-6',
                feature.span,
                feature.tall && 'min-h-[200px]',
              )}
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <feature.Icon className="size-5 text-primary" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {feature.name}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
