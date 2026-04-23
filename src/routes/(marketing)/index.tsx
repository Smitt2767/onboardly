import { createFileRoute } from '@tanstack/react-router'

import { CtaSection } from '@/features/marketing/components/cta-section'
import { FeaturesSection } from '@/features/marketing/components/features-section'
import { Footer } from '@/features/marketing/components/footer'
import { Header } from '@/features/marketing/components/header'
import { HeroSection } from '@/features/marketing/components/hero-section'
import { HowItWorksSection } from '@/features/marketing/components/how-it-works-section'
import { TwoWorldsSection } from '@/features/marketing/components/two-worlds-section'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(marketing)/')({
  headers: () => ({
    'Cache-Control': 'public, max-age=0, s-maxage=31536000, stale-while-revalidate=86400',
  }),
  head: () => {
    const { meta, links } = seo({
      title: 'AI-Powered Intern Onboarding',
      description:
        'Set up your team onboarding once. Every intern gets a personalized AI-generated learning path built from your own documentation.',
      url: '/',
    })
    return { meta, links }
  },
  component: HomePage,
})

function HomePage() {
  return (
    <div className="bg-background min-h-dvh">
      <Header />
      <main className="pt-16" id="main-content">
        <HeroSection />
        <TwoWorldsSection />
        <HowItWorksSection />
        <FeaturesSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  )
}
