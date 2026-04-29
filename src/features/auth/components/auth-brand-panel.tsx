import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { BookOpen, Quote, Sparkles, Users, Zap } from 'lucide-react'
import { useRef } from 'react'

import Logo from '@/components/icons/logo'
import { Link } from '@tanstack/react-router'

gsap.registerPlugin(useGSAP)

const STATS = [
  { label: 'Interns onboarded', value: '847+', icon: Users },
  { label: 'Lessons generated', value: '12k+', icon: BookOpen },
  { label: 'Avg. setup time', value: '< 1hr', icon: Zap },
]

const TESTIMONIAL = {
  quote:
    "We used to spend the first two weeks hand-holding every new intern. Onboardly cut that to half a day. It's genuinely changed how we onboard.",
  author: 'Sarah Chen',
  role: 'Engineering Lead · Vercel',
  avatar: 'SC',
}

export function AuthBrandPanel() {
  const panelRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.from('.brand-logo', { y: -16, autoAlpha: 0, duration: 0.6 })
          .from('.brand-heading', { y: 20, autoAlpha: 0, duration: 0.65 }, '-=0.3')
          .from('.brand-sub', { y: 14, autoAlpha: 0, duration: 0.55 }, '-=0.35')
          .from('.brand-stat', { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, '-=0.2')
          .from(
            cardRef.current,
            { y: 24, autoAlpha: 0, duration: 0.6, ease: 'power2.out' },
            '-=0.2',
          )

        // Gentle float on testimonial card
        gsap.to(cardRef.current, {
          y: -8,
          duration: 3.5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })

        // Orb pulse
        gsap.to('.brand-orb-1', {
          scale: 1.15,
          duration: 4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
        gsap.to('.brand-orb-2', {
          scale: 1.1,
          duration: 5.5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: 1.5,
        })
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.from(['.brand-logo', '.brand-heading', '.brand-sub', '.brand-stat', cardRef.current], {
          autoAlpha: 0,
          duration: 0.4,
          stagger: 0.07,
        })
      })
    },
    { scope: panelRef },
  )

  return (
    <div
      ref={panelRef}
      className="relative flex h-full flex-col overflow-hidden"
      style={{ background: 'oklch(0.145 0 0)' }}
      aria-hidden="true"
    >
      {/* Dot grid */}
      <div
        className="absolute inset-0 -z-0 opacity-30"
        style={{
          backgroundImage: 'radial-gradient(circle, oklch(1 0 0 / 8%) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Glow orbs */}
      <div
        className="brand-orb-1 absolute top-1/4 -left-32 -z-0 h-[480px] w-[480px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'oklch(0.508 0.118 165.612)' }}
      />
      <div
        className="brand-orb-2 absolute -right-24 bottom-1/3 -z-0 h-[360px] w-[360px] rounded-full opacity-15 blur-[100px]"
        style={{ background: 'oklch(0.508 0.118 165.612)' }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
        {/* Logo */}
        <Link to="/" className="brand-logo select-none" tabIndex={-1}>
          <Logo className="h-6 w-auto text-white" />
        </Link>

        {/* Center copy */}
        <div className="flex flex-col">
          <div
            className="brand-heading mb-2 inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-semibold tracking-widest uppercase"
            style={{
              borderColor: 'oklch(0.508 0.118 165.612 / 35%)',
              background: 'oklch(0.508 0.118 165.612 / 12%)',
              color: 'oklch(0.508 0.118 165.612)',
            }}
          >
            <Sparkles className="size-3" />
            AI-powered onboarding
          </div>

          <h2 className="brand-heading mt-4 text-3xl leading-[1.15] font-bold tracking-tight text-white xl:text-4xl">
            Onboard smarter,
            <br />
            not harder.
          </h2>

          <p
            className="brand-sub mt-4 max-w-sm text-base leading-relaxed"
            style={{ color: 'oklch(0.708 0 0)' }}
          >
            Upload your docs once. Every intern gets a personalised AI learning path — no manual
            work required.
          </p>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="brand-stat flex flex-col gap-1.5 rounded-xl p-3.5"
                style={{ background: 'oklch(1 0 0 / 6%)', border: '1px solid oklch(1 0 0 / 10%)' }}
              >
                <Icon className="size-4" style={{ color: 'oklch(0.508 0.118 165.612)' }} />
                <p className="text-lg font-bold text-white tabular-nums">{value}</p>
                <p className="text-[11px] leading-tight" style={{ color: 'oklch(0.708 0 0)' }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial card */}
        <div
          ref={cardRef}
          className="rounded-2xl p-5"
          style={{ background: 'oklch(1 0 0 / 7%)', border: '1px solid oklch(1 0 0 / 12%)' }}
        >
          <Quote className="mb-3 size-5" style={{ color: 'oklch(0.508 0.118 165.612)' }} />
          <p className="text-sm leading-relaxed text-white/80">{TESTIMONIAL.quote}</p>
          <div className="mt-4 flex items-center gap-3">
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ background: 'oklch(0.508 0.118 165.612 / 40%)' }}
            >
              {TESTIMONIAL.avatar}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{TESTIMONIAL.author}</p>
              <p className="text-xs" style={{ color: 'oklch(0.708 0 0)' }}>
                {TESTIMONIAL.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
