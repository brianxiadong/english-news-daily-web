import { useState, useCallback } from 'react'

interface CacheItem<T> {
  data: T
  timestamp: number
  expiresAt: number
}

interface CacheOptions {
  ttl?: number // Time to live in milliseconds (default: 5 minutes)
  maxSize?: number // Maximum number of items in cache (default: 50)
}

const DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes
const DEFAULT_MAX_SIZE = 50

function useCache<T>(options: CacheOptions = {}) {
  const { ttl = DEFAULT_TTL, maxSize = DEFAULT_MAX_SIZE } = options
  const [cache, setCache] = useState<Map<string, CacheItem<T>>>(new Map())

  // Get item from cache
  const get = useCallback((key: string): T | null => {
    const item = cache.get(key)
    if (!item) return null

    // Check if item has expired
    if (Date.now() > item.expiresAt) {
      setCache(prev => {
        const newCache = new Map(prev)
        newCache.delete(key)
        return newCache
      })
      return null
    }

    return item.data
  }, [cache])

  // Set item in cache
  const set = useCallback((key: string, data: T) => {
    setCache(prev => {
      const newCache = new Map(prev)
      
      // If cache is at max size, remove oldest item
      if (newCache.size >= maxSize) {
        const oldestKey = newCache.keys().next().value
        if (oldestKey) {
          newCache.delete(oldestKey)
        }
      }

      const now = Date.now()
      newCache.set(key, {
        data,
        timestamp: now,
        expiresAt: now + ttl
      })

      return newCache
    })
  }, [maxSize, ttl])

  // Check if key exists and is not expired
  const has = useCallback((key: string): boolean => {
    const item = cache.get(key)
    if (!item) return false
    
    if (Date.now() > item.expiresAt) {
      setCache(prev => {
        const newCache = new Map(prev)
        newCache.delete(key)
        return newCache
      })
      return false
    }
    
    return true
  }, [cache])

  // Remove item from cache
  const remove = useCallback((key: string) => {
    setCache(prev => {
      const newCache = new Map(prev)
      newCache.delete(key)
      return newCache
    })
  }, [])

  // Clear all cache
  const clear = useCallback(() => {
    setCache(new Map())
  }, [])

  // Clear expired items
  const clearExpired = useCallback(() => {
    setCache(prev => {
      const newCache = new Map(prev)
      const now = Date.now()
      
      for (const [key, item] of newCache.entries()) {
        if (now > item.expiresAt) {
          newCache.delete(key)
        }
      }
      
      return newCache
    })
  }, [])

  // Get cache statistics
  const getStats = useCallback(() => {
    const now = Date.now()
    let validItems = 0
    let expiredItems = 0
    
    for (const item of cache.values()) {
      if (now > item.expiresAt) {
        expiredItems++
      } else {
        validItems++
      }
    }
    
    return {
      totalItems: cache.size,
      validItems,
      expiredItems,
      maxSize,
      hitRate: 0 // This would need to be tracked separately
    }
  }, [cache, maxSize])

  return {
    get,
    set,
    has,
    remove,
    clear,
    clearExpired,
    getStats,
    size: cache.size
  }
}

export default useCache