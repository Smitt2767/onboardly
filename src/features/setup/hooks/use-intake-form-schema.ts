import { useQuery } from '@tanstack/react-query'
import { getIntakeFormSchemaFn } from '../functions/get-intake-form-schema'
import { setupQueryKeys } from '../utils/query-keys'

export function useIntakeFormSchema() {
  return useQuery({
    queryKey: setupQueryKeys.intakeForm(),
    queryFn: () => getIntakeFormSchemaFn(),
  })
}
