import { useState, useEffect, useCallback } from 'react'

interface PlaybackMemory {
  progress: number
  volume: number
  playbackRate: number
  lastPlayedDate: string
  textDisplayMode: 'english' | 'chinese' | 'bilingual'
  fontSize: number
}

interface UsePlaybackMemoryReturn {
  // Playback progress related
  getProgress: (date: string) => number
  saveProgress: (date: string, progress: number) => void
  
  // User preferences related
  volume: number
  setVolume: (volume: number) => void
  
  playbackRate: number
  setPlaybackRate: (rate: number) => void
  
  textDisplayMode: 'english' | 'chinese' | 'bilingual'
  setTextDisplayMode: (mode: 'english' | 'chinese' | 'bilingual') => void
  
  fontSize: number
  setFontSize: (size: number) => void
  
  lastPlayedDate: string
  setLastPlayedDate: (date: string) => void
  
  // Cleanup functions
  clearMemory: () => void
  clearOldProgress: (daysToKeep?: number) => void
}

const STORAGE_KEY = 'english-news-playback-memory'
const PROGRESS_KEY_PREFIX = 'progress-'
const DEFAULT_MEMORY: Omit<PlaybackMemory, 'progress'> = {
  volume: 1,
  playbackRate: 1,
  lastPlayedDate: '',
  textDisplayMode: 'bilingual',
  fontSize: 16
}

export default function usePlaybackMemory(): UsePlaybackMemoryReturn {
  const [memory, setMemory] = useState<Omit<PlaybackMemory, 'progress'>>(DEFAULT_MEMORY)

  // Load data from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsedMemory = JSON.parse(stored)
        setMemory({ ...DEFAULT_MEMORY, ...parsedMemory })
      }
    } catch (error) {
      console.warn('Failed to load playback memory:', error)
    }
  }, [])

  // Save data to localStorage
  const saveToStorage = useCallback((newMemory: Partial<Omit<PlaybackMemory, 'progress'>>) => {
    try {
      const updatedMemory = { ...memory, ...newMemory }
      setMemory(updatedMemory)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMemory))
    } catch (error) {
      console.warn('Failed to save playback memory:', error)
    }
  }, [memory])

  // Get playback progress for specific date
  const getProgress = useCallback((date: string): number => {
    try {
      const progressKey = `${PROGRESS_KEY_PREFIX}${date}`
      const stored = localStorage.getItem(progressKey)
      return stored ? parseFloat(stored) : 0
    } catch (error) {
      console.warn('Failed to get progress for date:', date, error)
      return 0
    }
  }, [])

  // Save playback progress for specific date
  const saveProgress = useCallback((date: string, progress: number) => {
    try {
      const progressKey = `${PROGRESS_KEY_PREFIX}${date}`
      localStorage.setItem(progressKey, progress.toString())
    } catch (error) {
      console.warn('Failed to save progress for date:', date, error)
    }
  }, [])

  // Volume control
  const setVolume = useCallback((volume: number) => {
    saveToStorage({ volume })
  }, [saveToStorage])

  // Playback speed control
  const setPlaybackRate = useCallback((playbackRate: number) => {
    saveToStorage({ playbackRate })
  }, [saveToStorage])

  // Text display mode control
  const setTextDisplayMode = useCallback((textDisplayMode: 'english' | 'chinese' | 'bilingual') => {
    saveToStorage({ textDisplayMode })
  }, [saveToStorage])

  // Font size control
  const setFontSize = useCallback((fontSize: number) => {
    saveToStorage({ fontSize })
  }, [saveToStorage])

  // Last played date control
  const setLastPlayedDate = useCallback((lastPlayedDate: string) => {
    saveToStorage({ lastPlayedDate })
  }, [saveToStorage])

  // Clear all memory data
  const clearMemory = useCallback(() => {
    try {
      // Clear main settings
      localStorage.removeItem(STORAGE_KEY)
      
      // Clear all playback progress
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        if (key.startsWith(PROGRESS_KEY_PREFIX)) {
          localStorage.removeItem(key)
        }
      })
      
      setMemory(DEFAULT_MEMORY)
    } catch (error) {
      console.warn('Failed to clear playback memory:', error)
    }
  }, [])

  // Clean up old playback progress (default keeps 30 days)
  const clearOldProgress = useCallback((daysToKeep: number = 30) => {
    try {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)
      const cutoffTimestamp = cutoffDate.getTime()
      
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        if (key.startsWith(PROGRESS_KEY_PREFIX)) {
          const dateStr = key.replace(PROGRESS_KEY_PREFIX, '')
          const date = new Date(dateStr)
          
          if (date.getTime() < cutoffTimestamp) {
            localStorage.removeItem(key)
          }
        }
      })
    } catch (error) {
      console.warn('Failed to clear old progress:', error)
    }
  }, [])

  return {
    getProgress,
    saveProgress,
    volume: memory.volume,
    setVolume,
    playbackRate: memory.playbackRate,
    setPlaybackRate,
    textDisplayMode: memory.textDisplayMode,
    setTextDisplayMode,
    fontSize: memory.fontSize,
    setFontSize,
    lastPlayedDate: memory.lastPlayedDate,
    setLastPlayedDate,
    clearMemory,
    clearOldProgress
  }
}