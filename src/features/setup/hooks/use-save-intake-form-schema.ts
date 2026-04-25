import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { saveIntakeFormSchemaFn } from '../functions/save-intake-form-schema'
import type { SaveIntakeFormSchemaInput } from '../schema/save-intake-form-schema'
import { setupQueryKeys } from '../utils/query-keys'

export function useSaveIntakeFormSchema() {
  return useMutation({
    mutationFn: (data: SaveIntakeFormSchemaInput) => saveIntakeFormSchemaFn({ data }),
    meta: { invalidates: [setupQueryKeys.intakeForm()] },
    onSuccess: () => toast.success('Intake form saved'),
    onError: (err: Error) => toast.error(err.message),
  })
}
