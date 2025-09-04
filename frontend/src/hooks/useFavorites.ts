import { useState, useEffect, useCallback } from 'react'

interface FavoriteItem {
  date: string
  title: string
  addedAt: number
  excerpt?: string
}

const FAVORITES_STORAGE_KEY = 'english-news-favorites'

export default function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])

  // Load favorites list from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_STORAGE_KEY)
      if (stored) {
        const parsedFavorites = JSON.parse(stored)
        setFavorites(parsedFavorites)
      }
    } catch (error) {
      console.error('Failed to load favorites:', error)
    }
  }, [])

  // Save favorites list to localStorage
  const saveFavorites = useCallback((newFavorites: FavoriteItem[]) => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavorites))
      setFavorites(newFavorites)
    } catch (error) {
      console.error('Failed to save favorites:', error)
    }
  }, [])

  // Add favorite
  const addFavorite = useCallback((date: string, title: string, excerpt?: string) => {
    const newFavorite: FavoriteItem = {
      date,
      title,
      addedAt: Date.now(),
      excerpt
    }
    
    const updatedFavorites = [newFavorite, ...favorites.filter(f => f.date !== date)]
    saveFavorites(updatedFavorites)
  }, [favorites, saveFavorites])

  // Remove favorite
  const removeFavorite = useCallback((date: string) => {
    const updatedFavorites = favorites.filter(f => f.date !== date)
    saveFavorites(updatedFavorites)
  }, [favorites, saveFavorites])

  // Check if already favorited
  const isFavorite = useCallback((date: string) => {
    return favorites.some(f => f.date === date)
  }, [favorites])

  // Toggle favorite status
  const toggleFavorite = useCallback((date: string, title: string, excerpt?: string) => {
    if (isFavorite(date)) {
      removeFavorite(date)
    } else {
      addFavorite(date, title, excerpt)
    }
  }, [isFavorite, removeFavorite, addFavorite])

  // Get favorites list (sorted by add time descending)
  const getFavorites = useCallback(() => {
    return [...favorites].sort((a, b) => b.addedAt - a.addedAt)
  }, [favorites])

  // Clean old favorites (keep specified days)
  const clearOldFavorites = useCallback((daysToKeep: number = 90) => {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000)
    const filteredFavorites = favorites.filter(f => f.addedAt > cutoffTime)
    
    if (filteredFavorites.length !== favorites.length) {
      saveFavorites(filteredFavorites)
    }
  }, [favorites, saveFavorites])

  return {
    favorites: getFavorites(),
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    clearOldFavorites
  }
}