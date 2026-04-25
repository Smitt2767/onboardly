import { validateInviteTokenFn } from '@/features/setup/functions/validate-invite-token'
import { JoinSignupForm } from '@/features/auth/components/join-signup-form'
import { seo } from '@/lib/utils/seo'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(auth)/join/$token/')({
  head: () => {
    const { meta, links } = seo({
      title: 'Join your team',
      description: 'Create your Onboardly account and start your personalised onboarding journey.',
      url: '/join',
      noIndex: true,
    })
    return { meta, links }
  },
  beforeLoad: async ({ params }) => {
    try {
      const result = await validateInviteTokenFn({ data: { token: params.token } })
      return { tokenData: result.data }
    } catch {
      throw redirect({ to: '/login' })
    }
  },
  component: JoinPage,
})

function JoinPage() {
  const { token } = Route.useParams()
  const { tokenData } = Route.useRouteContext()

  return (
    <JoinSignupForm
      inviteToken={token}
      departmentName={tokenData.departmentName}
      departmentType={tokenData.departmentType}
      tlName={tokenData.tlName}
    />
  )
}
