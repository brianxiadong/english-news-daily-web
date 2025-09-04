import React, { useState, useEffect } from 'react'
import { BarChart3, Clock, Calendar, Target, TrendingUp, Award } from 'lucide-react'
import useStudyStats from '../hooks/useStudyStats'
import './StudyStats.css'

interface StudyStatsProps {
  onClose?: () => void
}

const StudyStats: React.FC<StudyStatsProps> = ({ onClose }) => {
  const {
    stats,
    currentSession,
    isStudying,
    getCurrentSessionDuration,
    getDailyStats,
    formatDuration
  } = useStudyStats()
  
  const [currentSessionTime, setCurrentSessionTime] = useState(0)
  const [activeTab, setActiveTab] = useState<'overview' | 'daily' | 'achievements'>('overview')
  
  // Update current session time
  useEffect(() => {
    if (!isStudying) return
    
    const interval = setInterval(() => {
      setCurrentSessionTime(getCurrentSessionDuration())
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isStudying, getCurrentSessionDuration])
  
  const dailyStats = getDailyStats(7) // Last 7 days
  const maxDailyTime = Math.max(...dailyStats.map(d => d.totalTime), 1)
  
  const achievements = [
    {
      id: 'first-study',
      title: 'First Study',
      description: 'Complete your first study session',
      icon: '🎯',
      unlocked: stats.totalDaysStudied > 0
    },
    {
      id: 'week-streak',
      title: 'Week Streak',
      description: 'Study for 7 consecutive days',
      icon: '🔥',
      unlocked: stats.currentStreak >= 7
    },
    {
      id: 'hour-master',
      title: 'Time Master',
      description: 'Accumulate 1 hour of study time',
      icon: '⏰',
      unlocked: stats.totalStudyTime >= 3600
    },
    {
      id: 'news-explorer',
      title: 'News Explorer',
      description: 'Complete 10 news articles',
      icon: '📰',
      unlocked: stats.totalNewsCompleted >= 10
    },
    {
      id: 'consistency-king',
      title: 'Consistency King',
      description: 'Study for 30 consecutive days',
      icon: '👑',
      unlocked: stats.currentStreak >= 30
    },
    {
      id: 'time-champion',
      title: 'Time Champion',
      description: 'Accumulate 10 hours of study time',
      icon: '🏆',
      unlocked: stats.totalStudyTime >= 36000
    }
  ]
  
  const unlockedAchievements = achievements.filter(a => a.unlocked)
  const lockedAchievements = achievements.filter(a => !a.unlocked)
  
  return (
    <div className="study-stats-overlay">
      <div className="study-stats">
        <div className="stats-header">
          <h2>
            <BarChart3 size={24} />
            Learning Statistics
          </h2>
          {onClose && (
            <button className="close-button" onClick={onClose} aria-label="Close statistics">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
        
        {/* Current Session */}
        {isStudying && currentSession && (
          <div className="current-session">
            <div className="session-info">
              <Clock size={20} />
              <span>Currently studying</span>
              <div className="session-time">{formatDuration(currentSessionTime)}</div>
            </div>
            <div className="session-news">
              Study date: {currentSession.newsDate}
            </div>
          </div>
        )}
        
        {/* Tab Navigation */}
        <div className="stats-tabs">
          <button 
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <TrendingUp size={16} />
            Overview
          </button>
          <button 
            className={`tab-button ${activeTab === 'daily' ? 'active' : ''}`}
            onClick={() => setActiveTab('daily')}
          >
            <Calendar size={16} />
            Daily
          </button>
          <button 
            className={`tab-button ${activeTab === 'achievements' ? 'active' : ''}`}
            onClick={() => setActiveTab('achievements')}
          >
            <Award size={16} />
            Achievements
          </button>
        </div>
        
        <div className="stats-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="overview-tab">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">
                    <Clock size={24} />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{formatDuration(stats.totalStudyTime)}</div>
                    <div className="stat-label">Total Study Time</div>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">
                    <Calendar size={24} />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.totalDaysStudied}</div>
                    <div className="stat-label">Study Days</div>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">
                    <Target size={24} />
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.totalNewsCompleted}</div>
                    <div className="stat-label">News Completed</div>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon streak">
                    🔥
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.currentStreak}</div>
                    <div className="stat-label">Current Streak</div>
                  </div>
                </div>
              </div>
              
              <div className="additional-stats">
                <div className="stat-row">
                  <span className="stat-label">Average Daily Study</span>
                  <span className="stat-value">{formatDuration(Math.round(stats.averageDailyTime))}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">This Week Study Time</span>
                  <span className="stat-value">{formatDuration(stats.thisWeekTime)}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">This Month Study Time</span>
                  <span className="stat-value">{formatDuration(stats.thisMonthTime)}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Longest Streak</span>
                  <span className="stat-value">{stats.longestStreak} days</span>
                </div>
                {stats.lastStudyDate && (
                  <div className="stat-row">
                    <span className="stat-label">Last Study</span>
                    <span className="stat-value">{new Date(stats.lastStudyDate).toLocaleDateString('en-US')}</span>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Daily Tab */}
          {activeTab === 'daily' && (
            <div className="daily-tab">
              <h3>Last 7 Days Study</h3>
              <div className="daily-chart">
                {dailyStats.map((day) => {
                  const height = maxDailyTime > 0 ? (day.totalTime / maxDailyTime) * 100 : 0
                  const date = new Date(day.date)
                  const dayName = date.toLocaleDateString('zh-CN', { weekday: 'short' })
                  const isToday = day.date === new Date().toISOString().split('T')[0]
                  
                  return (
                    <div key={day.date} className={`daily-bar ${isToday ? 'today' : ''}`}>
                      <div className="bar-container">
                        <div 
                          className="bar-fill" 
                          style={{ height: `${Math.max(height, 2)}%` }}
                          title={`${dayName}: ${formatDuration(day.totalTime)}`}
                        ></div>
                      </div>
                      <div className="bar-label">
                        <div className="day-name">{dayName}</div>
                        <div className="day-time">{formatDuration(day.totalTime)}</div>
                        {day.newsCompleted > 0 && (
                          <div className="day-news">{day.newsCompleted} articles</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          
          {/* Achievements Tab */}
          {activeTab === 'achievements' && (
            <div className="achievements-tab">
              <div className="achievements-summary">
                <h3>Achievement Unlock {unlockedAchievements.length}/{achievements.length}</h3>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(unlockedAchievements.length / achievements.length) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              {unlockedAchievements.length > 0 && (
                <div className="achievements-section">
                  <h4>Unlocked Achievements</h4>
                  <div className="achievements-grid">
                    {unlockedAchievements.map(achievement => (
                      <div key={achievement.id} className="achievement-card unlocked">
                        <div className="achievement-icon">{achievement.icon}</div>
                        <div className="achievement-content">
                          <div className="achievement-title">{achievement.title}</div>
                          <div className="achievement-description">{achievement.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {lockedAchievements.length > 0 && (
                <div className="achievements-section">
                  <h4>Locked Achievements</h4>
                  <div className="achievements-grid">
                    {lockedAchievements.map(achievement => (
                      <div key={achievement.id} className="achievement-card locked">
                        <div className="achievement-icon">🔒</div>
                        <div className="achievement-content">
                          <div className="achievement-title">{achievement.title}</div>
                          <div className="achievement-description">{achievement.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StudyStats