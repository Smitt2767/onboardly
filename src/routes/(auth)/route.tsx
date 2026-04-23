import { createFileRoute, Outlet, useRouterState } from '@tanstack/react-router'

import { SiteHeader } from '@/components/site-header'
import { AuthBrandPanel } from '@/features/auth/components/auth-brand-panel'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/(auth)')({
  component: AuthLayout,
})

function AuthLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isLogin = pathname.includes('/login')

  const headerRight = (
    <span className="text-sm text-muted-foreground">
      {isLogin ? (
        <>
          No account?{' '}
          <Link to={'/signup' as any} className="text-primary font-medium hover:underline">
            Sign up
          </Link>
        </>
      ) : (
        <>
          Already have an account?{' '}
          <Link to={'/login' as any} className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </>
      )}
    </span>
  )

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Left: brand panel — desktop only */}
      <div className="hidden w-[45%] shrink-0 xl:w-[42%] lg:block">
        <AuthBrandPanel />
      </div>

      {/* Right: form area */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        {/* Mobile-only header (brand panel is hidden on mobile) */}
        <SiteHeader
          rightContent={headerRight}
          className="lg:hidden"
        />

        {/* Desktop: just the toggle link, no logo (brand panel has it) */}
        <div className="hidden items-center justify-end px-8 py-5 lg:flex">
          {headerRight}
        </div>

        {/* Scrollable form area */}
        <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-10 sm:px-10">
          <div className="w-full max-w-sm">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
