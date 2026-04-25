import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { generateInviteLinkFn } from '../functions/generate-invite-link'
import { getInviteLinkFn } from '../functions/get-invite-link'
import type { GenerateInviteLinkInput } from '../schema/generate-invite-link'
import { setupQueryKeys } from '../utils/query-keys'

export function useInviteLink() {
  return useQuery({
    queryKey: setupQueryKeys.inviteLink(),
    queryFn: () => getInviteLinkFn(),
  })
}

export function useGenerateInviteLink() {
  return useMutation({
    mutationFn: (data: GenerateInviteLinkInput) => generateInviteLinkFn({ data }),
    meta: { invalidates: [setupQueryKeys.inviteLink()] },
    onError: (err: Error) => toast.error(err.message),
  })
}
