import { useEffect, useRef } from 'react'
import { useRouterState } from '@tanstack/react-router'

export function TopLoader() {
  const isLoading = useRouterState({ select: (s) => s.isLoading })
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return

    if (isLoading) {
      bar.style.transition = 'none'
      bar.style.width = '0%'
      bar.style.opacity = '1'
      // Trigger reflow so the transition-less reset is applied before animating
      void bar.offsetWidth
      bar.style.transition = 'width 8s cubic-bezier(0.1, 0.05, 0, 1)'
      bar.style.width = '85%'
    } else {
      bar.style.transition = 'width 0.2s ease-out'
      bar.style.width = '100%'
      const timer = setTimeout(() => {
        bar.style.transition = 'opacity 0.3s ease'
        bar.style.opacity = '0'
      }, 200)
      return () => clearTimeout(timer)
    }
  }, [isLoading])

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-[2px] pointer-events-none">
      <div
        ref={barRef}
        className="h-full bg-primary"
        style={{ width: '0%', opacity: 0 }}
      />
    </div>
  )
}
