import { useState, useEffect, useRef } from 'react'

interface PreloadedAudio {
  date: string
  audioElement: HTMLAudioElement
  loaded: boolean
  error: boolean
}

interface UseAudioPreloaderReturn {
  preloadAudio: (date: string, audioUrl: string) => void
  getPreloadedAudio: (date: string) => HTMLAudioElement | null
  isPreloaded: (date: string) => boolean
  clearPreloadedAudio: (date: string) => void
  clearAllPreloadedAudio: () => void
  preloadedCount: number
}

const useAudioPreloader = (): UseAudioPreloaderReturn => {
  const [preloadedAudios, setPreloadedAudios] = useState<Map<string, PreloadedAudio>>(new Map())
  const preloadQueueRef = useRef<Set<string>>(new Set())
  const maxPreloadedAudios = 5 // Maximum 5 audio files to preload

  // Preload audio file
  const preloadAudio = (date: string, audioUrl: string) => {
    // Skip if already in preload queue or already preloaded
    if (preloadQueueRef.current.has(date) || preloadedAudios.has(date)) {
      return
    }

    // If preloaded audio count reaches limit, remove the oldest one
    if (preloadedAudios.size >= maxPreloadedAudios) {
      const oldestDate = Array.from(preloadedAudios.keys())[0]
      clearPreloadedAudio(oldestDate)
    }

    preloadQueueRef.current.add(date)

    const audioElement = new Audio()
    audioElement.preload = 'auto'
    audioElement.crossOrigin = 'anonymous'

    // Create preload audio object
    const preloadedAudio: PreloadedAudio = {
      date,
      audioElement,
      loaded: false,
      error: false
    }

    // Add to preload list
    setPreloadedAudios(prev => {
      const newMap = new Map(prev)
      newMap.set(date, preloadedAudio)
      return newMap
    })

    // Listen for load complete event
    const handleLoadedData = () => {
      setPreloadedAudios(prev => {
        const newMap = new Map(prev)
        const audio = newMap.get(date)
        if (audio) {
          audio.loaded = true
          newMap.set(date, audio)
        }
        return newMap
      })
      preloadQueueRef.current.delete(date)
      console.log(`Audio preloaded successfully: ${date}`)
    }

    // Listen for load error event
    const handleError = () => {
      setPreloadedAudios(prev => {
        const newMap = new Map(prev)
        const audio = newMap.get(date)
        if (audio) {
          audio.error = true
          newMap.set(date, audio)
        }
        return newMap
      })
      preloadQueueRef.current.delete(date)
      console.warn(`Failed to preload audio: ${date}`)
    }

    audioElement.addEventListener('loadeddata', handleLoadedData)
    audioElement.addEventListener('error', handleError)
    audioElement.addEventListener('abort', () => preloadQueueRef.current.delete(date))

    // Start loading audio
    audioElement.src = audioUrl
    audioElement.load()
  }

  // Get preloaded audio element
  const getPreloadedAudio = (date: string): HTMLAudioElement | null => {
    const preloadedAudio = preloadedAudios.get(date)
    if (preloadedAudio && preloadedAudio.loaded && !preloadedAudio.error) {
      return preloadedAudio.audioElement
    }
    return null
  }

  // Check if audio is preloaded
  const isPreloaded = (date: string): boolean => {
    const preloadedAudio = preloadedAudios.get(date)
    return preloadedAudio ? preloadedAudio.loaded && !preloadedAudio.error : false
  }

  // Clear preloaded audio for specified date
  const clearPreloadedAudio = (date: string) => {
    const preloadedAudio = preloadedAudios.get(date)
    if (preloadedAudio) {
      // Stop audio playback and clean up resources
      preloadedAudio.audioElement.pause()
      preloadedAudio.audioElement.src = ''
      preloadedAudio.audioElement.load()
      
      setPreloadedAudios(prev => {
        const newMap = new Map(prev)
        newMap.delete(date)
        return newMap
      })
    }
    preloadQueueRef.current.delete(date)
  }

  // Clear all preloaded audio
  const clearAllPreloadedAudio = () => {
    preloadedAudios.forEach((preloadedAudio) => {
      preloadedAudio.audioElement.pause()
      preloadedAudio.audioElement.src = ''
      preloadedAudio.audioElement.load()
    })
    setPreloadedAudios(new Map())
    preloadQueueRef.current.clear()
  }

  // Clean up all preloaded audio on component unmount
  useEffect(() => {
    return () => {
      // Clean up directly without updating state
      preloadedAudios.forEach((preloadedAudio) => {
        preloadedAudio.audioElement.pause()
        preloadedAudio.audioElement.src = ''
        preloadedAudio.audioElement.load()
      })
      preloadQueueRef.current.clear()
    }
  }, [])

  return {
    preloadAudio,
    getPreloadedAudio,
    isPreloaded,
    clearPreloadedAudio,
    clearAllPreloadedAudio,
    preloadedCount: preloadedAudios.size
  }
}

export default useAudioPreloader