import { createFileRoute, Outlet } from '@tanstack/react-router'

import { SiteHeader } from '@/components/site-header'
import { AuthBrandPanel } from '@/features/auth/components/auth-brand-panel'
import { publicOnlyRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(auth)')({
  beforeLoad: () => publicOnlyRoute(),
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Left: brand panel — desktop only */}
      <div className="hidden w-[45%] shrink-0 lg:block xl:w-[42%]">
        <AuthBrandPanel />
      </div>

      {/* Right: form area */}
      <div className="bg-background flex min-w-0 flex-1 flex-col">
        {/* Mobile-only header */}
        <SiteHeader className="lg:hidden" />

        {/* Scrollable form area */}
        <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-10 sm:px-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
