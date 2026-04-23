import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef } from 'react'
import { Link } from '@tanstack/react-router'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const FOOTER_LINKS = {
  Product: [
    { label: 'How it Works', href: '#how-it-works' },
  ],
  Company: [
    { label: 'About', href: '#about' },
    { label: 'Contact', href: 'mailto:hello@onboardly.app' },
  ],
  Legal: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
  ],
}

export function Footer() {
  const footerRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from(footerRef.current, {
        y: 30,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 90%',
          once: true,
        },
      })
    },
    { scope: footerRef },
  )

  return (
    <footer
      ref={footerRef}
      className="border-t border-white/10 bg-background"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center select-none" aria-label="Onboardly home">
              <span className="font-heading text-lg font-bold tracking-tight text-foreground">
                Onboard<span className="text-primary">ly</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              AI-powered intern onboarding.
              <br />
              Set up once. Onboard forever.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="mb-3 text-xs font-semibold tracking-widest text-foreground uppercase">
                {group}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href as any}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Onboardly. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built for teams that onboard well.
          </p>
        </div>
      </div>
    </footer>
  )
}
