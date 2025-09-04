import { useState, useCallback } from 'react'
import useCache from './useCache'
import { apiRequest } from '../utils/api'

interface SearchResult {
  date: string
  title: string
  englishText: string
  chineseText: string
  matchedText: string
  score: number
}

interface SearchResponse {
  results: SearchResult[]
  total: number
  query: string
}

interface SearchState {
  results: SearchResult[]
  loading: boolean
  error: string | null
}

// API_BASE_URL is now handled by apiRequest utility

function useSearchCache() {
  const cache = useCache<SearchResponse>({
    ttl: 5 * 60 * 1000, // 5 minutes for search results
    maxSize: 20 // Cache up to 20 search queries
  })
  
  const [loadingQueries, setLoadingQueries] = useState<Set<string>>(new Set())
  const [errorQueries, setErrorQueries] = useState<Map<string, string>>(new Map())

  // Normalize query for consistent caching
  const normalizeQuery = useCallback((query: string): string => {
    return query.trim().toLowerCase()
  }, [])

  // Search with caching
  const search = useCallback(async (query: string): Promise<SearchState> => {
    const normalizedQuery = normalizeQuery(query)
    
    if (!normalizedQuery) {
      return {
        results: [],
        loading: false,
        error: null
      }
    }

    // Check cache first
    const cachedResult = cache.get(normalizedQuery)
    if (cachedResult) {
      return {
        results: cachedResult.results,
        loading: false,
        error: null
      }
    }

    // Check if already loading
    if (loadingQueries.has(normalizedQuery)) {
      return {
        results: [],
        loading: true,
        error: null
      }
    }

    // Set loading state
    setLoadingQueries(prev => new Set(prev).add(normalizedQuery))
    setErrorQueries(prev => {
      const newMap = new Map(prev)
      newMap.delete(normalizedQuery)
      return newMap
    })

    try {
      const response = await apiRequest(`/search?q=${encodeURIComponent(query.trim())}`)
      const data: SearchResponse = await response.json()
      
      // Cache the result
      cache.set(normalizedQuery, data)
      
      // Clear loading state
      setLoadingQueries(prev => {
        const newSet = new Set(prev)
        newSet.delete(normalizedQuery)
        return newSet
      })
      
      return {
        results: data.results || [],
        loading: false,
        error: null
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Search failed'
      
      // Set error state
      setErrorQueries(prev => new Map(prev).set(normalizedQuery, errorMessage))
      setLoadingQueries(prev => {
        const newSet = new Set(prev)
        newSet.delete(normalizedQuery)
        return newSet
      })
      
      return {
        results: [],
        loading: false,
        error: errorMessage
      }
    }
  }, [cache, normalizeQuery, loadingQueries])

  // Get current loading state for a query
  const isLoading = useCallback((query: string): boolean => {
    const normalizedQuery = normalizeQuery(query)
    return loadingQueries.has(normalizedQuery)
  }, [loadingQueries, normalizeQuery])

  // Get current error state for a query
  const getError = useCallback((query: string): string | null => {
    const normalizedQuery = normalizeQuery(query)
    return errorQueries.get(normalizedQuery) || null
  }, [errorQueries, normalizeQuery])

  // Check if query results are cached
  const isCached = useCallback((query: string): boolean => {
    const normalizedQuery = normalizeQuery(query)
    return cache.has(normalizedQuery)
  }, [cache, normalizeQuery])

  // Get cached results without triggering a new search
  const getCachedResults = useCallback((query: string): SearchResult[] => {
    const normalizedQuery = normalizeQuery(query)
    const cachedResult = cache.get(normalizedQuery)
    return cachedResult?.results || []
  }, [cache, normalizeQuery])

  // Clear cache for specific query
  const clearQuery = useCallback((query: string) => {
    const normalizedQuery = normalizeQuery(query)
    cache.remove(normalizedQuery)
    setLoadingQueries(prev => {
      const newSet = new Set(prev)
      newSet.delete(normalizedQuery)
      return newSet
    })
    setErrorQueries(prev => {
      const newMap = new Map(prev)
      newMap.delete(normalizedQuery)
      return newMap
    })
  }, [cache, normalizeQuery])

  // Clear all search cache
  const clearAllSearches = useCallback(() => {
    cache.clear()
    setLoadingQueries(new Set())
    setErrorQueries(new Map())
  }, [cache])

  // Get cache statistics
  const getCacheStats = useCallback(() => {
    return {
      ...cache.getStats(),
      loadingQueries: loadingQueries.size,
      errorQueries: errorQueries.size
    }
  }, [cache, loadingQueries, errorQueries])

  return {
    search,
    isLoading,
    getError,
    isCached,
    getCachedResults,
    clearQuery,
    clearAllSearches,
    getCacheStats
  }
}

export default useSearchCache