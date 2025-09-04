import { useState, useCallback, useEffect } from 'react'
import useCache from './useCache'
import { apiRequest } from '../utils/api'

interface Episode {
  timestamp: string
  audioUrl: string
  english: string
  chinese: string
  duration?: number
}

interface NewsItem {
  date: string
  audioUrl: string
  englishText: string
  chineseText: string
  title: string
  duration?: number
  episodes?: Episode[]
  totalEpisodes?: number
}

interface NewsCache {
  newsItem: NewsItem | null
  loading: boolean
  error: string | null
}

// API_BASE_URL is now handled by apiRequest utility

function useNewsCache() {
  const cache = useCache<NewsItem>({
    ttl: 10 * 60 * 1000, // 10 minutes for news data
    maxSize: 30 // Cache up to 30 news items
  })
  
  const [loadingStates, setLoadingStates] = useState<Map<string, boolean>>(new Map())
  const [errorStates, setErrorStates] = useState<Map<string, string>>(new Map())

  // Get news item with caching
  const getNewsItem = useCallback(async (date: string): Promise<NewsCache> => {
    // Check cache first
    const cachedItem = cache.get(date)
    if (cachedItem) {
      return {
        newsItem: cachedItem,
        loading: false,
        error: null
      }
    }

    // Check if already loading
    if (loadingStates.get(date)) {
      return {
        newsItem: null,
        loading: true,
        error: null
      }
    }

    // Set loading state
    setLoadingStates(prev => new Map(prev).set(date, true))
    setErrorStates(prev => {
      const newMap = new Map(prev)
      newMap.delete(date)
      return newMap
    })

    try {
      const response = await apiRequest(`/news/${date}`)
      const newsItem: NewsItem = await response.json()
      
      // Cache the result
      cache.set(date, newsItem)
      
      // Clear loading state
      setLoadingStates(prev => {
        const newMap = new Map(prev)
        newMap.delete(date)
        return newMap
      })
      
      return {
        newsItem,
        loading: false,
        error: null
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch news'
      
      // Set error state
      setErrorStates(prev => new Map(prev).set(date, errorMessage))
      setLoadingStates(prev => {
        const newMap = new Map(prev)
        newMap.delete(date)
        return newMap
      })
      
      return {
        newsItem: null,
        loading: false,
        error: errorMessage
      }
    }
  }, [cache, loadingStates])

  // Preload news items for given dates
  const preloadNewsItems = useCallback(async (dates: string[]) => {
    const promises = dates.map(date => {
      // Only preload if not already cached or loading
      if (!cache.has(date) && !loadingStates.get(date)) {
        return getNewsItem(date)
      }
      return Promise.resolve(null)
    })
    
    await Promise.allSettled(promises)
  }, [cache, loadingStates, getNewsItem])

  // Get current loading state for a date
  const isLoading = useCallback((date: string): boolean => {
    return loadingStates.get(date) || false
  }, [loadingStates])

  // Get current error state for a date
  const getError = useCallback((date: string): string | null => {
    return errorStates.get(date) || null
  }, [errorStates])

  // Check if news item is cached
  const isCached = useCallback((date: string): boolean => {
    return cache.has(date)
  }, [cache])

  // Clear cache for specific date
  const clearNewsItem = useCallback((date: string) => {
    cache.remove(date)
    setLoadingStates(prev => {
      const newMap = new Map(prev)
      newMap.delete(date)
      return newMap
    })
    setErrorStates(prev => {
      const newMap = new Map(prev)
      newMap.delete(date)
      return newMap
    })
  }, [cache])

  // Clear all cached news items
  const clearAllNews = useCallback(() => {
    cache.clear()
    setLoadingStates(new Map())
    setErrorStates(new Map())
  }, [cache])

  // Get cache statistics
  const getCacheStats = useCallback(() => {
    return {
      ...cache.getStats(),
      loadingItems: loadingStates.size,
      errorItems: errorStates.size
    }
  }, [cache, loadingStates, errorStates])

  // Clean up expired items periodically
  useEffect(() => {
    const interval = setInterval(() => {
      cache.clearExpired()
    }, 60000) // Clean every minute

    return () => clearInterval(interval)
  }, [cache])

  return {
    getNewsItem,
    preloadNewsItems,
    isLoading,
    getError,
    isCached,
    clearNewsItem,
    clearAllNews,
    getCacheStats
  }
}

export default useNewsCache