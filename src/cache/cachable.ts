import { Cache } from './cache'
import type { CacheTime } from './constants'

interface CacheableOptions<TArgs extends unknown[]> {
  key: (...args: TArgs) => string
  tags?: Array<(...args: TArgs) => string>
  ttl: CacheTime
}

export function cacheable<TArgs extends unknown[], TReturn>(
  options: CacheableOptions<TArgs>,
  fn: (...args: TArgs) => Promise<TReturn>,
): (...args: TArgs) => Promise<{ data: TReturn; cacheHit: boolean }> {
  return async (...args: TArgs) => {
    const cacheKey = options.key(...args)

    const cached = await Cache.get<TReturn>(cacheKey)
    if (cached !== null) return { data: cached, cacheHit: true }

    const result = await fn(...args)

    if (result !== null && result !== undefined) {
      if (options.tags) {
        await Cache.setTagged(
          cacheKey,
          result,
          options.ttl,
          options.tags.map((tag) => tag(...args)),
        )
      } else {
        await Cache.set(cacheKey, result, options.ttl)
      }
    }

    return { data: result, cacheHit: false }
  }
}
