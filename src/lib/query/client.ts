import { MutationCache, QueryClient, matchQuery } from '@tanstack/react-query'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      invalidates?: readonly (readonly string[])[]
    }
  }
}

export function createQueryClient() {
  let queryClient: QueryClient
  queryClient = new QueryClient({
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _context, mutation) => {
        const invalidates = mutation.meta?.invalidates
        if (!invalidates?.length) return
        queryClient.invalidateQueries({
          predicate: (query) => invalidates.some((queryKey) => matchQuery({ queryKey }, query)),
        })
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  })
  return queryClient
}
