import { useState, useEffect } from 'react'
import './App.css'
import DateSelector from './components/DateSelector'
import AudioPlayer from './components/AudioPlayer'
import TextDisplay from './components/TextDisplay'
import SkeletonLoader from './components/SkeletonLoader'
import ErrorDisplay from './components/ErrorBoundary'
import FavoriteButton from './components/FavoriteButton'
import FavoritesList from './components/FavoritesList'
import SearchBox from './components/SearchBox'
import StudyStats from './components/StudyStats'
import usePlaybackMemory from './hooks/usePlaybackMemory'
import useFavorites from './hooks/useFavorites'
import useAudioPreloader from './hooks/useAudioPreloader'
import useNewsCache from './hooks/useNewsCache'
import useSearchCache from './hooks/useSearchCache'
import useStudyStats from './hooks/useStudyStats'

interface Episode {
  timestamp: string
  audioUrl: string
  english: string
  chinese: string
  duration?: number
}

interface NewsData {
  date: string
  totalEpisodes: number
  episodes: Episode[]
}

interface NewsItem {
  date: string
  audioUrl: string
  englishText: string
  chineseText: string
  duration?: number
}

function App() {
  const { lastPlayedDate, clearOldProgress } = usePlaybackMemory()
  const { isFavorite, toggleFavorite, clearOldFavorites } = useFavorites()
  const { preloadAudio, clearAllPreloadedAudio } = useAudioPreloader()
  const { getNewsItem, preloadNewsItems, isLoading, getError, clearAllNews } = useNewsCache()
  const { clearAllSearches } = useSearchCache()
  const { startStudySession, endStudySession, isStudying } = useStudyStats()
  
  const [selectedDate, setSelectedDate] = useState(() => {
    // If there's a last played date within the last 7 days, use that date
    if (lastPlayedDate) {
      const lastDate = new Date(lastPlayedDate)
      const today = new Date()
      const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff >= 0 && daysDiff <= 7) {
        return lastPlayedDate
      }
    }
    
    // Use the latest available data date
    return '2025-09-03'
  })
  const [newsData, setNewsData] = useState<NewsData | null>(null)
  const [currentEpisodeIndex, setCurrentEpisodeIndex] = useState(0)
  const [newsItem, setNewsItem] = useState<NewsItem | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [showFavorites, setShowFavorites] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showStats, setShowStats] = useState(false)
  
  // Get loading and error states from cache
  const loading = isLoading(selectedDate)
  const error = getError(selectedDate)

  const fetchNewsItem = async (date: string, isRetry: boolean = false) => {
    if (!isRetry) {
      setRetryCount(0)
    }
    
    try {
      const result = await getNewsItem(date)
      if (result.newsItem) {
        // Check if the result has the new multi-episode format
        if (result.newsItem.episodes && result.newsItem.totalEpisodes) {
          // New format with multiple episodes
          const newsData = result.newsItem as NewsData
          setNewsData(newsData)
          setCurrentEpisodeIndex(0) // Reset to first episode
          
          // Set the current episode as newsItem for compatibility
          const currentEpisode = newsData.episodes[0]
          setNewsItem({
            date: newsData.date,
            audioUrl: currentEpisode.audioUrl,
            englishText: currentEpisode.english,
            chineseText: currentEpisode.chinese,
            duration: currentEpisode.duration
          })
        } else {
          // Legacy format with single episode
          setNewsData({
            date: result.newsItem.date,
            totalEpisodes: 1,
            episodes: [{
              timestamp: 'legacy',
              audioUrl: result.newsItem.audioUrl,
              english: result.newsItem.englishText,
              chinese: result.newsItem.chineseText,
              duration: result.newsItem.duration
            }]
          })
          setCurrentEpisodeIndex(0)
          
          setNewsItem({
            date: result.newsItem.date,
            audioUrl: result.newsItem.audioUrl,
            englishText: result.newsItem.englishText,
            chineseText: result.newsItem.chineseText,
            duration: result.newsItem.duration
          })
        }
        
        setRetryCount(0)
        
        // Start study session when news is loaded
        if (!isStudying) {
          startStudySession(date)
        }
      } else if (result.error) {
        setNewsItem(null)
        setNewsData(null)
      }
    } catch (err) {
      console.error('Failed to fetch news item:', err)
      setNewsItem(null)
      setNewsData(null)
    }
  }
  
  const handleRetry = () => {
    const newRetryCount = retryCount + 1
    setRetryCount(newRetryCount)
    fetchNewsItem(selectedDate, true)
  }

  useEffect(() => {
    fetchNewsItem(selectedDate)
  }, [selectedDate])
  
  // Clean up old playback progress data (execute once on app startup)
  useEffect(() => {
    clearOldProgress(30) // Keep 30 days of data
    clearOldFavorites(90) // Keep 90 days of favorites data
    
    // Clean up preloaded audio and cache on component unmount
    return () => {
      clearAllPreloadedAudio()
      clearAllNews()
      clearAllSearches()
    }
  }, [])
  
  const handleFavoriteToggle = () => {
    if (newsItem) {
      const title = `${selectedDate} English News`
      const excerpt = newsItem.englishText.substring(0, 100) + '...'
      toggleFavorite(selectedDate, title, excerpt)
    }
  }
  
  const handleFavoriteSelect = (date: string) => {
    // End current study session when selecting from favorites
    if (isStudying) {
      endStudySession(false)
    }
    
    setSelectedDate(date)
    setShowFavorites(false)
  }
  
  const handleEpisodeChange = (episodeIndex: number) => {
    if (newsData && episodeIndex >= 0 && episodeIndex < newsData.episodes.length) {
      setCurrentEpisodeIndex(episodeIndex)
      const episode = newsData.episodes[episodeIndex]
      setNewsItem({
        date: newsData.date,
        audioUrl: episode.audioUrl,
        englishText: episode.english,
        chineseText: episode.chinese,
        duration: episode.duration
      })
    }
  }
  
  const handlePreviousEpisode = () => {
    if (currentEpisodeIndex > 0) {
      handleEpisodeChange(currentEpisodeIndex - 1)
    }
  }
  
  const handleNextEpisode = () => {
    if (newsData && currentEpisodeIndex < newsData.episodes.length - 1) {
      handleEpisodeChange(currentEpisodeIndex + 1)
    }
  }
  

  
  const handlePreloadRequest = async (dates: string[]) => {
    // Preload news data first
    await preloadNewsItems(dates)
    
    // Then preload audio for successfully cached items
    for (const date of dates) {
      try {
        const result = await getNewsItem(date)
        if (result.newsItem) {
          preloadAudio(date, result.newsItem.audioUrl)
        }
      } catch (error) {
        console.warn(`Failed to preload audio for ${date}:`, error)
      }
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-text">
            <h1>🎧 Daily English News</h1>
            <p>Listen to daily English news with bilingual subtitles</p>
          </div>
          <div className="header-actions">
            <button 
              className="search-toggle-button"
              onClick={() => setShowSearch(!showSearch)}
              title="Search News"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <span>Search</span>
            </button>
            <button 
              className="favorites-toggle-button"
              onClick={() => setShowFavorites(!showFavorites)}
              title="View Favorites"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
              </svg>
              <span>Favorites</span>
            </button>
            <button 
              className="stats-toggle-button"
              onClick={() => setShowStats(!showStats)}
              title="Learning Statistics"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3v18h18"></path>
                <path d="M18 17V9"></path>
                <path d="M13 17V5"></path>
                <path d="M8 17v-3"></path>
              </svg>
              <span>Stats</span>
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <DateSelector 
          selectedDate={selectedDate}
          onDateChange={(date) => {
            // End current study session when changing dates
            if (isStudying) {
              endStudySession(false)
            }
            setSelectedDate(date)
          }}
        />

        {loading && <SkeletonLoader type="full" />}
        
        {error && (
          <ErrorDisplay 
            error={error}
            onRetry={handleRetry}
            retryCount={retryCount}
            maxRetries={3}
          />
        )}

        {newsItem && !loading && (
          <>
            <div className="content-header">
              <FavoriteButton 
                isFavorite={isFavorite(selectedDate)}
                onToggle={handleFavoriteToggle}
                disabled={loading}
              />
            </div>
            
            {/* Episode Selector */}
            {newsData && newsData.totalEpisodes > 1 && (
              <div className="episode-selector">
                <div className="episode-info">
                  <span className="episode-count">{newsData.totalEpisodes} episodes available</span>
                  <span className="current-episode">Episode {currentEpisodeIndex + 1} of {newsData.totalEpisodes}</span>
                </div>
                <div className="episode-controls">
                  <button 
                    className="episode-nav-button"
                    onClick={handlePreviousEpisode}
                    disabled={currentEpisodeIndex === 0}
                    title="Previous Episode"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                    Previous
                  </button>
                  
                  <div className="episode-list">
                    {newsData.episodes.map((episode, index) => (
                      <button
                        key={episode.timestamp}
                        className={`episode-button ${
                          index === currentEpisodeIndex ? 'active' : ''
                        }`}
                        onClick={() => handleEpisodeChange(index)}
                        title={`Episode ${index + 1} - ${episode.timestamp}`}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>
                  
                  <button 
                    className="episode-nav-button"
                    onClick={handleNextEpisode}
                    disabled={currentEpisodeIndex === newsData.episodes.length - 1}
                    title="Next Episode"
                  >
                    Next
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
            
            <AudioPlayer 
              audioUrl={newsItem.audioUrl}
              duration={newsItem.duration}
              currentDate={selectedDate}
              onPreloadRequest={handlePreloadRequest}
            />
            
            <TextDisplay 
              englishText={newsItem.englishText}
              chineseText={newsItem.chineseText}
            />
          </>
        )}
        
        {showSearch && (
          <div className="search-overlay">
            <SearchBox
              onClose={() => setShowSearch(false)}
            />
          </div>
        )}
        
        {showFavorites && (
          <div className="favorites-overlay">
            <FavoritesList 
              onDateSelect={handleFavoriteSelect}
              onClose={() => setShowFavorites(false)}
            />
          </div>
        )}
        
        {showStats && (
          <div className="stats-overlay">
            <StudyStats onClose={() => setShowStats(false)} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
