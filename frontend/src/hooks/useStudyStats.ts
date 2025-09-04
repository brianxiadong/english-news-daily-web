import { useState, useEffect, useCallback } from 'react'

interface StudySession {
  date: string
  startTime: number
  endTime: number
  duration: number // in seconds
  newsDate: string
  completed: boolean
}

interface DailyStats {
  date: string
  totalTime: number // in seconds
  sessionsCount: number
  newsCompleted: number
  lastStudyTime: number
}



interface StudyStats {
  totalStudyTime: number // in seconds
  totalDaysStudied: number
  totalNewsCompleted: number
  currentStreak: number
  longestStreak: number
  averageDailyTime: number
  thisWeekTime: number
  thisMonthTime: number
  lastStudyDate: string | null
}

const STORAGE_KEY = 'english-news-study-stats'
const SESSION_STORAGE_KEY = 'english-news-current-session'

function useStudyStats() {
  const [stats, setStats] = useState<StudyStats>({
    totalStudyTime: 0,
    totalDaysStudied: 0,
    totalNewsCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
    averageDailyTime: 0,
    thisWeekTime: 0,
    thisMonthTime: 0,
    lastStudyDate: null
  })
  
  const [currentSession, setCurrentSession] = useState<StudySession | null>(null)
  const [isStudying, setIsStudying] = useState(false)

  // Load stats from localStorage
  const loadStats = useCallback(() => {
    try {
      const savedStats = localStorage.getItem(STORAGE_KEY)
      if (savedStats) {
        const parsedStats = JSON.parse(savedStats)
        setStats(parsedStats)
      }
      
      // Check for ongoing session
      const savedSession = sessionStorage.getItem(SESSION_STORAGE_KEY)
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession)
        setCurrentSession(parsedSession)
        setIsStudying(true)
      }
    } catch (error) {
      console.error('Failed to load study stats:', error)
    }
  }, [])

  // Save stats to localStorage
  const saveStats = useCallback((newStats: StudyStats) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats))
      setStats(newStats)
    } catch (error) {
      console.error('Failed to save study stats:', error)
    }
  }, [])

  // Calculate streaks
  const calculateStreaks = useCallback((sessions: StudySession[]): { current: number; longest: number } => {
    if (sessions.length === 0) return { current: 0, longest: 0 }

    // Group sessions by date
    const studyDates = [...new Set(sessions.map(s => s.date))].sort()
    
    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 0
    
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    
    // Calculate current streak (from today backwards)
    for (let i = studyDates.length - 1; i >= 0; i--) {
      const date = studyDates[i]
      const expectedDate = i === studyDates.length - 1 ? 
        (date === today || date === yesterday ? date : null) :
        new Date(new Date(studyDates[i + 1]).getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      
      if (date === expectedDate || (i === studyDates.length - 1 && (date === today || date === yesterday))) {
        currentStreak++
      } else {
        break
      }
    }
    
    // Calculate longest streak
    for (let i = 0; i < studyDates.length; i++) {
      if (i === 0) {
        tempStreak = 1
      } else {
        const prevDate = new Date(studyDates[i - 1])
        const currDate = new Date(studyDates[i])
        const diffDays = (currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000)
        
        if (diffDays === 1) {
          tempStreak++
        } else {
          longestStreak = Math.max(longestStreak, tempStreak)
          tempStreak = 1
        }
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak)
    
    return { current: currentStreak, longest: longestStreak }
  }, [])

  // Get all sessions from localStorage
  const getAllSessions = useCallback((): StudySession[] => {
    try {
      const sessionsData = localStorage.getItem('english-news-study-sessions')
      return sessionsData ? JSON.parse(sessionsData) : []
    } catch (error) {
      console.error('Failed to load sessions:', error)
      return []
    }
  }, [])

  // Save session to localStorage
  const saveSession = useCallback((session: StudySession) => {
    try {
      const sessions = getAllSessions()
      sessions.push(session)
      localStorage.setItem('english-news-study-sessions', JSON.stringify(sessions))
    } catch (error) {
      console.error('Failed to save session:', error)
    }
  }, [getAllSessions])

  // Recalculate stats from all sessions
  const recalculateStats = useCallback(() => {
    const sessions = getAllSessions()
    
    if (sessions.length === 0) {
      saveStats({
        totalStudyTime: 0,
        totalDaysStudied: 0,
        totalNewsCompleted: 0,
        currentStreak: 0,
        longestStreak: 0,
        averageDailyTime: 0,
        thisWeekTime: 0,
        thisMonthTime: 0,
        lastStudyDate: null
      })
      return
    }

    const totalStudyTime = sessions.reduce((sum, s) => sum + s.duration, 0)
    const totalNewsCompleted = sessions.filter(s => s.completed).length
    const uniqueDates = [...new Set(sessions.map(s => s.date))]
    const totalDaysStudied = uniqueDates.length
    
    const { current: currentStreak, longest: longestStreak } = calculateStreaks(sessions)
    
    const averageDailyTime = totalDaysStudied > 0 ? totalStudyTime / totalDaysStudied : 0
    
    // Calculate this week's time
    const now = new Date()
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())
    const thisWeekTime = sessions
      .filter(s => new Date(s.date) >= weekStart)
      .reduce((sum, s) => sum + s.duration, 0)
    
    // Calculate this month's time
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const thisMonthTime = sessions
      .filter(s => new Date(s.date) >= monthStart)
      .reduce((sum, s) => sum + s.duration, 0)
    
    const lastStudyDate = sessions.length > 0 ? 
      sessions.sort((a, b) => b.endTime - a.endTime)[0].date : null

    const newStats: StudyStats = {
      totalStudyTime,
      totalDaysStudied,
      totalNewsCompleted,
      currentStreak,
      longestStreak,
      averageDailyTime,
      thisWeekTime,
      thisMonthTime,
      lastStudyDate
    }

    saveStats(newStats)
  }, [getAllSessions, calculateStreaks, saveStats])

  // Start a study session
  const startStudySession = useCallback((newsDate: string) => {
    if (isStudying) return

    const session: StudySession = {
      date: new Date().toISOString().split('T')[0],
      startTime: Date.now(),
      endTime: 0,
      duration: 0,
      newsDate,
      completed: false
    }

    setCurrentSession(session)
    setIsStudying(true)
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  }, [isStudying])

  // End current study session
  const endStudySession = useCallback((completed: boolean = false) => {
    if (!currentSession || !isStudying) return

    const endTime = Date.now()
    const duration = Math.floor((endTime - currentSession.startTime) / 1000)
    
    // Only save sessions longer than 10 seconds
    if (duration >= 10) {
      const completedSession: StudySession = {
        ...currentSession,
        endTime,
        duration,
        completed
      }

      saveSession(completedSession)
      recalculateStats()
    }

    setCurrentSession(null)
    setIsStudying(false)
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
  }, [currentSession, isStudying, saveSession, recalculateStats])

  // Get current session duration
  const getCurrentSessionDuration = useCallback((): number => {
    if (!currentSession || !isStudying) return 0
    return Math.floor((Date.now() - currentSession.startTime) / 1000)
  }, [currentSession, isStudying])

  // Get daily stats for a specific date range
  const getDailyStats = useCallback((days: number = 7): DailyStats[] => {
    const sessions = getAllSessions()
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
    
    const dailyStats: DailyStats[] = []
    
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
      const dateStr = date.toISOString().split('T')[0]
      
      const daySessions = sessions.filter(s => s.date === dateStr)
      const totalTime = daySessions.reduce((sum, s) => sum + s.duration, 0)
      const newsCompleted = daySessions.filter(s => s.completed).length
      const lastStudyTime = daySessions.length > 0 ? 
        Math.max(...daySessions.map(s => s.endTime)) : 0
      
      dailyStats.push({
        date: dateStr,
        totalTime,
        sessionsCount: daySessions.length,
        newsCompleted,
        lastStudyTime
      })
    }
    
    return dailyStats
  }, [getAllSessions])

  // Format time duration
  const formatDuration = useCallback((seconds: number): string => {
    if (seconds < 60) {
      return `${seconds}s`
    } else if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60)
      const remainingSeconds = seconds % 60
      return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`
    } else {
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
    }
  }, [])

  // Clear all stats
  const clearAllStats = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('english-news-study-sessions')
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    
    setStats({
      totalStudyTime: 0,
      totalDaysStudied: 0,
      totalNewsCompleted: 0,
      currentStreak: 0,
      longestStreak: 0,
      averageDailyTime: 0,
      thisWeekTime: 0,
      thisMonthTime: 0,
      lastStudyDate: null
    })
    
    setCurrentSession(null)
    setIsStudying(false)
  }, [])

  // Load stats on mount
  useEffect(() => {
    loadStats()
  }, [loadStats])

  // Auto-save current session periodically
  useEffect(() => {
    if (!isStudying || !currentSession) return

    const interval = setInterval(() => {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
        ...currentSession,
        duration: getCurrentSessionDuration()
      }))
    }, 5000) // Save every 5 seconds

    return () => clearInterval(interval)
  }, [isStudying, currentSession, getCurrentSessionDuration])

  return {
    stats,
    currentSession,
    isStudying,
    startStudySession,
    endStudySession,
    getCurrentSessionDuration,
    getDailyStats,
    formatDuration,
    clearAllStats,
    recalculateStats
  }
}

export default useStudyStats