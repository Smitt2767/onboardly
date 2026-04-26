import { useQuery } from '@tanstack/react-query'
import { getIntakeFormSchemaFn } from '@/features/setup/functions/get-intake-form-schema'
import { dashboardKeys } from '../utils/query-keys'

export function useDashboardIntakeFormSchema() {
  return useQuery({
    queryKey: dashboardKeys.intakeForm(),
    queryFn: () => getIntakeFormSchemaFn(),
  })
}
