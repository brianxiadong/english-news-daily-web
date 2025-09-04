import { useState, useRef, useEffect } from 'react'
import './AudioPlayer.css'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts'
import usePlaybackMemory from '../hooks/usePlaybackMemory'
import useAudioPreloader from '../hooks/useAudioPreloader'
import useStudyStats from '../hooks/useStudyStats'

interface AudioPlayerProps {
  audioUrl: string
  duration?: number
  currentDate: string
  onPreloadRequest?: (dates: string[]) => void
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, duration, currentDate, onPreloadRequest }) => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [totalDuration, setTotalDuration] = useState(duration || 0)
  const [loading, setLoading] = useState(true)
  const progressSaveTimeoutRef = useRef<number | null>(null)
  
  // Playback memory functionality
  const {
    getProgress,
    saveProgress,
    volume,
    setVolume: setMemoryVolume,
    playbackRate,
    setPlaybackRate: setMemoryPlaybackRate,
    setLastPlayedDate
  } = usePlaybackMemory()
  
  // Audio preloading functionality
  const {
    getPreloadedAudio,
    isPreloaded,
    preloadedCount
  } = useAudioPreloader()
  
  // Study statistics functionality
  const { endStudySession, isStudying } = useStudyStats()

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    
    // Try to use preloaded audio
    const preloadedAudio = getPreloadedAudio(currentDate)
    if (preloadedAudio && preloadedAudio.src !== audioUrl) {
      // If there's preloaded audio but URL doesn't match, use new URL
      audio.src = audioUrl
    } else if (preloadedAudio) {
      // Use preloaded audio data
      console.log(`Using preloaded audio for ${currentDate}`)
    }

    const updateTime = () => {
      const newTime = audio.currentTime
      setCurrentTime(newTime)
      
      // Delay saving playback progress to avoid frequent writes
      if (progressSaveTimeoutRef.current) {
        clearTimeout(progressSaveTimeoutRef.current)
      }
      
      progressSaveTimeoutRef.current = setTimeout(() => {
        saveProgress(currentDate, newTime)
      }, 2000) // Save after 2 seconds
    }
    const updateDuration = () => {
      setTotalDuration(audio.duration)
      setLoading(false)
      
      // Restore playback progress
      const savedProgress = getProgress(currentDate)
      if (savedProgress > 0 && savedProgress < audio.duration - 5) { // Only restore if more than 5 seconds from the end
        audio.currentTime = savedProgress
        setCurrentTime(savedProgress)
      }
      
      // Apply saved volume and playback speed
      audio.volume = volume
      audio.playbackRate = playbackRate
      
      // Trigger preloading of adjacent dates
      if (onPreloadRequest) {
        const currentDateObj = new Date(currentDate)
        const prevDate = new Date(currentDateObj)
        prevDate.setDate(currentDateObj.getDate() - 1)
        const nextDate = new Date(currentDateObj)
        nextDate.setDate(currentDateObj.getDate() + 1)
        
        const datesToPreload = [
          prevDate.toISOString().split('T')[0],
          nextDate.toISOString().split('T')[0]
        ]
        
        onPreloadRequest(datesToPreload)
      }
    }
    const handleEnded = () => {
      setIsPlaying(false)
      // Clear progress for this date when playback ends
      saveProgress(currentDate, 0)
      
      // Mark study session as completed when audio finishes
      if (isStudying) {
        endStudySession(true) // true indicates completed study
      }
    }
    const handleLoadStart = () => setLoading(true)
    const handleCanPlay = () => setLoading(false)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('loadstart', handleLoadStart)
    audio.addEventListener('canplay', handleCanPlay)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('loadstart', handleLoadStart)
      audio.removeEventListener('canplay', handleCanPlay)
      
      // Clean up timer
      if (progressSaveTimeoutRef.current) {
        clearTimeout(progressSaveTimeoutRef.current)
      }
    }
  }, [audioUrl, currentDate, getProgress, saveProgress, volume, playbackRate])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio) return

    try {
      if (isPlaying) {
        audio.pause()
      } else {
        await audio.play()
        // Record the last played date
        setLastPlayedDate(currentDate)
      }
      setIsPlaying(!isPlaying)
    } catch (error) {
      console.error('Error playing audio:', error)
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return
    
    const newTime = parseFloat(e.target.value)
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return

    const newVolume = parseFloat(e.target.value)
    audio.volume = newVolume
    setMemoryVolume(newVolume)
  }

  const handlePlaybackRateChange = (rate: number) => {
    const audio = audioRef.current
    if (!audio) return

    audio.playbackRate = rate
    setMemoryPlaybackRate(rate)
  }

  const skip = (seconds: number) => {
    const audio = audioRef.current
    if (!audio) return

    audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, totalDuration))
  }

  const adjustVolume = (delta: number) => {
    const audio = audioRef.current
    if (!audio) return

    const newVolume = Math.max(0, Math.min(1, volume + delta))
    audio.volume = newVolume
    setMemoryVolume(newVolume)
  }

  const adjustSpeed = (delta: number) => {
    const audio = audioRef.current
    if (!audio) return

    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2]
    const currentIndex = speeds.indexOf(playbackRate)
    const newIndex = Math.max(0, Math.min(speeds.length - 1, currentIndex + delta))
    const newRate = speeds[newIndex]
    
    audio.playbackRate = newRate
    setMemoryPlaybackRate(newRate)
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  // Keyboard shortcuts
  const { shortcuts } = useKeyboardShortcuts({
    onPlayPause: togglePlay,
    onSeekForward: () => skip(15),
    onSeekBackward: () => skip(-15),
    onVolumeUp: () => adjustVolume(0.1),
    onVolumeDown: () => adjustVolume(-0.1),
    onSpeedUp: () => adjustSpeed(1),
    onSpeedDown: () => adjustSpeed(-1),
    disabled: loading
  })

  const [showShortcuts, setShowShortcuts] = useState(false)

  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
      />
      
      <div className="player-info">
        {isPreloaded(currentDate) && (
          <div className="preload-indicator" title="Audio preloaded">
            ⚡
          </div>
        )}
        {preloadedCount > 0 && (
          <div className="preload-count" title={`${preloadedCount} audio files preloaded`}>
            📦 {preloadedCount}
          </div>
        )}
      </div>
      
      <div className="shortcuts-toggle">
        <button 
          className="shortcuts-btn"
          onClick={() => setShowShortcuts(!showShortcuts)}
          title="Keyboard Shortcuts"
        >
          ⌨️
        </button>
        
        {showShortcuts && (
          <div className="shortcuts-panel">
            <h4>Keyboard Shortcuts</h4>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.playPause}</span>
              <span>Play/Pause</span>
            </div>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.seekBackward}</span>
              <span>Rewind 15s</span>
            </div>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.seekForward}</span>
              <span>Forward 15s</span>
            </div>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.volumeUp}</span>
              <span>Volume+</span>
            </div>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.volumeDown}</span>
              <span>Volume-</span>
            </div>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.speedUp}</span>
              <span>Speed Up</span>
            </div>
            <div className="shortcut-item">
              <span className="shortcut-key">{shortcuts.speedDown}</span>
              <span>Speed Down</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="audio-controls">
        <div className="main-controls">
          <button 
            onClick={() => skip(-15)} 
            className="control-btn"
            disabled={loading}
            title="Rewind 15s"
          >
            ⏪
          </button>
          
          <button 
            onClick={togglePlay} 
            className="play-btn"
            disabled={loading}
          >
            {loading ? '⏳' : isPlaying ? '⏸️' : '▶️'}
          </button>
          
          <button 
            onClick={() => skip(15)} 
            className="control-btn"
            disabled={loading}
            title="Forward 15s"
          >
            ⏩
          </button>
        </div>

        <div className="progress-section">
          <span className="time-display">
            {formatTime(currentTime)}
          </span>
          
          <input
            type="range"
            min="0"
            max={totalDuration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="progress-bar"
            disabled={loading}
          />
          
          <span className="time-display">
            {formatTime(totalDuration)}
          </span>
        </div>

        <div className="secondary-controls">
          <div className="playback-rate">
            <label>Speed:</label>
            <select 
              value={playbackRate} 
              onChange={(e) => handlePlaybackRateChange(parseFloat(e.target.value))}
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>
            </select>
          </div>

          <div className="volume-control">
            <span>🔊</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="volume-slider"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AudioPlayer