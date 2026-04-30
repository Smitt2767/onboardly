import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useRef } from 'react'

import Logo from '@/components/icons/logo'
import { cn } from '@/lib/utils'
import { Link } from '@tanstack/react-router'

gsap.registerPlugin(useGSAP)

interface SiteHeaderProps {
  rightContent?: React.ReactNode
  className?: string
}

export function SiteHeader({ rightContent, className }: SiteHeaderProps) {
  const headerRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from(headerRef.current, {
        y: -16,
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power2.out',
      })
    },
    { scope: headerRef },
  )

  return (
    <header
      ref={headerRef}
      className={cn(
        'flex h-14 items-center justify-between px-6',
        'border-border/50 border-b',
        className,
      )}
    >
      <Link to="/" className="text-primary select-none" aria-label="Onboardly home">
        <Logo className="h-5 w-auto text-white" />
      </Link>

      {rightContent && <div className="flex items-center">{rightContent}</div>}
    </header>
  )
}
