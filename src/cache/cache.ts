import { CACHE_TIMES } from '@/cache/constants'
import type { CacheTime } from '@/cache/constants'
import { redis } from '@/lib/redis/client'

export class Cache {
  static async get<T>(key: string): Promise<T | null> {
    try {
      const cached = await redis.get<T>(key)
      if (cached !== null && cached !== undefined) return cached
    } catch (err) {
      console.error(`Cache read failed for key "${key}": ${(err as Error).message}`)
    }
    return null
  }

  static async set<T>(key: string, value: T, ttl: CacheTime): Promise<void> {
    if (value === null || value === undefined) return
    try {
      await redis.set(key, JSON.stringify(value), { ex: CACHE_TIMES[ttl] })
    } catch (err) {
      console.error(`Cache write failed for key "${key}": ${(err as Error).message}`)
    }
  }

  static async setTagged<T>(key: string, value: T, ttl: CacheTime, tags: string[]): Promise<void> {
    try {
      const ttlSeconds = CACHE_TIMES[ttl]
      const pipeline = redis.pipeline()
      pipeline.set(key, JSON.stringify(value), { ex: ttlSeconds })
      for (const tag of tags) {
        pipeline.sadd(tag, key)
        pipeline.expire(tag, ttlSeconds)
      }
      await pipeline.exec()
    } catch (err) {
      console.error(`Cache tagged write failed for key "${key}": ${(err as Error).message}`)
    }
  }

  static async invalidate(...keys: string[]): Promise<void> {
    if (!keys.length) return
    try {
      await redis.del(...(keys as [string, ...string[]]))
    } catch (err) {
      console.error(`Cache invalidation failed: ${(err as Error).message}`)
    }
  }

  static async invalidateByTag(...tags: string[]): Promise<void> {
    try {
      const keys = (await Promise.all(tags.map((t) => redis.smembers(t)))).flat()
      const pipeline = redis.pipeline()
      if (keys.length) {
        const unique = [...new Set(keys)]
        unique.forEach((k) => pipeline.del(k))
      }
      tags.forEach((t) => pipeline.del(t))
      await pipeline.exec()
    } catch (err) {
      console.error(`Cache tag invalidation failed: ${(err as Error).message}`)
    }
  }
}
