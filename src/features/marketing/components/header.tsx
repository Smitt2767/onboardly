import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { Menu, X } from 'lucide-react'
import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/cn'
import { Link } from '@tanstack/react-router'

gsap.registerPlugin(useGSAP)

const NAV_LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'How it Works', href: '#how-it-works' },
]

export function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useGSAP(
    () => {
      gsap.from(headerRef.current, {
        y: -20,
        autoAlpha: 0,
        duration: 0.6,
        ease: 'power2.out',
      })
    },
    { scope: headerRef },
  )

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-50',
        'border-b border-white/10',
        'bg-background/60 backdrop-blur-xl',
        'supports-backdrop-filter:bg-background/40',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 select-none" aria-label="Onboardly home">
          <span className="font-heading text-foreground text-lg font-bold tracking-tight">
            Onboard<span className="text-primary">ly</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="text-muted-foreground hover:text-foreground rounded-md px-3 py-2 text-sm transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <Button asChild size="sm">
            <Link to="/signup">Get Started</Link>
          </Button>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="text-muted-foreground hover:text-foreground flex size-9 items-center justify-center rounded-md transition-colors md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="bg-background/80 border-t border-white/10 px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md px-3 py-2.5 text-sm transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 border-t border-white/10 pt-3">
            <Button asChild size="sm" className="w-full">
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
