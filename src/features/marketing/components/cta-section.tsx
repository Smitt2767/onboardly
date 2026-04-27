import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ArrowRight, LogIn } from 'lucide-react'
import { useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

gsap.registerPlugin(useGSAP)

export function CtaSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useGSAP(
    async () => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      gsap.registerPlugin(ScrollTrigger)
      gsap.from(contentRef.current, {
        y: 40,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: contentRef.current, start: 'top 85%', once: true },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      aria-label="Call to action"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      {/* Wide diffuse glow */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 flex items-center justify-center">
        <div className="bg-primary/10 h-[500px] w-[800px] rounded-full blur-[120px]" />
      </div>

      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <div ref={contentRef}>
          <h2 className="font-heading text-foreground text-4xl font-bold tracking-tight sm:text-5xl">
            Your interns deserve a better first week.
          </h2>
          <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-lg leading-relaxed">
            Stop repeating yourself. Set up Onboardly once and every future intern gets a
            personalized, structured onboarding experience — automatically.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="h-11 px-6 text-base">
              <Link to={'/signup'}>
                Get Started as a Team Lead
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="h-11 px-6 text-base">
              <Link to={'/login'}>
                <LogIn className="mr-2 size-4" />
                Sign In
              </Link>
            </Button>
          </div>

          <p className="text-muted-foreground mt-4 text-xs">
            No credit card required to get started.
          </p>
        </div>
      </div>
    </section>
  )
}
