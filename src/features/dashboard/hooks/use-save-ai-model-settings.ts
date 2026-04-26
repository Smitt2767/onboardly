import type { EmbeddingModel, GenerationModel } from '@/lib/constants/enums'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { saveAiModelSettingsFn } from '../functions/save-ai-model-settings'
import { dashboardKeys } from '../utils/query-keys'

export function useSaveAiModelSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { generationModel: GenerationModel; embeddingModel: EmbeddingModel }) =>
      saveAiModelSettingsFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings() })
    },
  })
}
