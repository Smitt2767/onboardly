import { useGSAP } from '@gsap/react'
import {
  ArtificialIntelligence01Icon,
  BookOpen01Icon,
  Home01Icon,
  Logout01Icon,
  Megaphone01Icon,
  Note01Icon,
  Settings01Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { gsap } from 'gsap'
import { useRef } from 'react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useLogout } from '@/features/auth/hooks/use-logout'
import { authClient } from '@/lib/auth/auth-client'
import { cn } from '@/lib/utils'

gsap.registerPlugin(useGSAP)

const NAV_MAIN = [
  { path: '/learn' as const, title: 'Dashboard', icon: Home01Icon, exact: true },
  { path: '/learn/path' as const, title: 'My Path', icon: BookOpen01Icon, exact: false },
  {
    path: '/learn/tutor' as const,
    title: 'AI Tutor',
    icon: ArtificialIntelligence01Icon,
    exact: false,
  },
  { path: '/learn/notes' as const, title: 'Notes', icon: Note01Icon, exact: false },
  {
    path: '/learn/announcements' as const,
    title: 'Announcements',
    icon: Megaphone01Icon,
    exact: false,
  },
]


const PAGE_TITLES: { prefix: string; title: string }[] = [
  { prefix: '/learn/path', title: 'My Learning Path' },
  { prefix: '/learn/skills', title: 'Skill Detail' },
  { prefix: '/learn/tutor', title: 'AI Tutor' },
  { prefix: '/learn/notes', title: 'My Notes' },
  { prefix: '/learn/announcements', title: 'Announcements' },
  { prefix: '/learn/week-complete', title: 'Week Complete' },
  { prefix: '/learn/settings', title: 'Settings' },
  { prefix: '/learn', title: 'Dashboard' },
]

function getPageTitle(pathname: string) {
  for (const { prefix, title } of PAGE_TITLES) {
    if (pathname === prefix || pathname.startsWith(prefix + '/')) return title
  }
  return 'Learn'
}

function isNavActive(pathname: string, path: string, exact?: boolean) {
  if (exact) return pathname === path
  return pathname === path || pathname.startsWith(path + '/')
}

function getInitials(name?: string | null) {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function LearnLayout() {
  const router = useRouterState()
  const pathname = router.location.pathname
  const { data: session } = authClient.useSession()
  const logout = useLogout()
  const containerRef = useRef<HTMLDivElement>(null)
  const pageTitle = getPageTitle(pathname)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.from('.learn-sidebar', { x: -20, autoAlpha: 0, duration: 0.5 })
          .from('.learn-header', { y: -12, autoAlpha: 0, duration: 0.4 }, '-=0.3')
          .from('.learn-main', { y: 16, autoAlpha: 0, duration: 0.45 }, '-=0.25')
          .from(
            '.learn-nav-item',
            { x: -10, autoAlpha: 0, duration: 0.28, stagger: 0.045 },
            '-=0.5',
          )
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.from(['.learn-sidebar', '.learn-header', '.learn-main', '.learn-nav-item'], {
          autoAlpha: 0,
          duration: 0.2,
          stagger: 0.03,
        })
      })
    },
    { scope: containerRef },
  )

  return (
    <TooltipProvider>
      <SidebarProvider
        defaultOpen
        style={{ '--sidebar-width-icon': '3.5rem' } as React.CSSProperties}
      >
        <div ref={containerRef} className="flex min-h-dvh w-full">
          {/* ───────── Sidebar ───────── */}
          <Sidebar className="learn-sidebar border-border/50 border-r" collapsible="icon">
            {/* Logo */}
            <SidebarHeader className="border-border/50 h-14 justify-center border-b px-3">
              <Link to="/" className="flex items-center gap-2.5 px-1 select-none" tabIndex={-1}>
                <div className="bg-primary flex size-7 shrink-0 items-center justify-center rounded-lg shadow-sm">
                  <span className="text-primary-foreground text-xs leading-none font-bold">O</span>
                </div>
                <span className="font-heading text-foreground text-sm font-bold tracking-tight group-data-[collapsible=icon]:hidden">
                  Onboard<span className="text-primary">ly</span>
                </span>
              </Link>
            </SidebarHeader>

            {/* Nav */}
            <SidebarContent className="py-3">
              <SidebarGroup className="px-3">
                <SidebarGroupLabel className="text-muted-foreground/70 mb-1 px-2 text-[10px] font-semibold tracking-widest uppercase group-data-[collapsible=icon]:hidden">
                  Learning
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {NAV_MAIN.map((item) => {
                      const active = isNavActive(pathname, item.path, item.exact)
                      return (
                        <SidebarMenuItem key={item.path} className="learn-nav-item">
                          <SidebarMenuButton
                            asChild
                            isActive={active}
                            tooltip={item.title}
                            className={cn(
                              'h-9 cursor-pointer gap-2.5 rounded-lg transition-colors duration-150',
                              active
                                ? 'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary font-medium'
                                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                            )}
                          >
                            <Link to={item.path}>
                              <HugeiconsIcon
                                icon={item.icon}
                                strokeWidth={active ? 2.5 : 2}
                                className="size-4 shrink-0"
                              />
                              <span className="text-sm">{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            {/* User footer */}
            <SidebarFooter className="border-border/50 border-t p-2 group-data-[collapsible=icon]:items-center">
              <SidebarMenu className="group-data-[collapsible=icon]:items-center">
                <SidebarMenuItem className="group-data-[collapsible=icon]:w-fit">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuButton
                        size="lg"
                        tooltip={session?.user?.name ?? 'Account'}
                        className="hover:bg-accent cursor-pointer rounded-lg group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center!"
                      >
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                            {getInitials(session?.user?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                          <p className="text-foreground truncate text-sm font-semibold">
                            {session?.user?.name ?? 'Intern'}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {session?.user?.email ?? ''}
                          </p>
                        </div>
                      </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="top" align="start" sideOffset={6} className="w-52">
                      <div className="px-2 py-1.5">
                        <p className="truncate text-sm font-semibold">
                          {session?.user?.name ?? 'Intern'}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {session?.user?.email}
                        </p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/learn/settings" className="cursor-pointer">
                          <HugeiconsIcon
                            icon={Settings01Icon}
                            strokeWidth={2}
                            className="mr-2 size-4"
                          />
                          Settings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive cursor-pointer"
                        onClick={() => logout.mutate()}
                      >
                        <HugeiconsIcon
                          icon={Logout01Icon}
                          strokeWidth={2}
                          className="mr-2 size-4"
                        />
                        Sign out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>

          {/* ───────── Main area ───────── */}
          <SidebarInset className="flex min-h-dvh flex-col">
            {/* Header */}
            <header className="learn-header border-border/50 bg-background/95 sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b px-4 backdrop-blur-sm">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground -ml-1 size-8 transition-colors" />
              <div className="bg-border h-4 w-px" aria-hidden="true" />
              <h1 className="text-foreground text-sm font-semibold">{pageTitle}</h1>
            </header>

            {/* Content */}
            <main className="learn-main flex-1 overflow-y-auto">
              <Outlet />
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  )
}
