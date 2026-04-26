import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { saveIntakeFormSchemaFn } from '@/features/setup/functions/save-intake-form-schema'
import type { SaveIntakeFormSchemaInput } from '@/features/setup/schema/save-intake-form-schema'
import { dashboardKeys } from '../utils/query-keys'

export function useDashboardSaveIntakeFormSchema() {
  return useMutation({
    mutationFn: (data: SaveIntakeFormSchemaInput) => saveIntakeFormSchemaFn({ data }),
    meta: { invalidates: [dashboardKeys.intakeForm()] },
    onSuccess: () => toast.success('Intake form saved'),
    onError: (err: Error) => toast.error(err.message),
  })
}
