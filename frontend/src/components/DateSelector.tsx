import { useState, useEffect } from 'react'
import './DateSelector.css'
import { apiRequest } from '../utils/api'

interface DateSelectorProps {
  selectedDate: string
  onDateChange: (date: string) => void
}

const DateSelector: React.FC<DateSelectorProps> = ({ selectedDate, onDateChange }) => {
  const [availableDates, setAvailableDates] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAvailableDates()
  }, [])

  const fetchAvailableDates = async () => {
    try {
      const response = await apiRequest('/dates')
      const dates = await response.json()
      setAvailableDates(dates.sort((a: string, b: string) => b.localeCompare(a)))
    } catch (error) {
      console.error('Failed to fetch available dates:', error)
      // Fallback to actual available dates from GitHub repository
      const fallbackDates = ['2025-09-03', '2025-09-02', '2025-09-01']
      setAvailableDates(fallbackDates)
    } finally {
      setLoading(false)
    }
  }

  const goToPreviousDate = () => {
    const currentIndex = availableDates.indexOf(selectedDate)
    if (currentIndex < availableDates.length - 1) {
      onDateChange(availableDates[currentIndex + 1])
    }
  }

  const goToNextDate = () => {
    const currentIndex = availableDates.indexOf(selectedDate)
    if (currentIndex > 0) {
      onDateChange(availableDates[currentIndex - 1])
    }
  }

  const goToToday = () => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const todayStr = `${year}-${month}-${day}`
    
    if (availableDates.includes(todayStr)) {
      onDateChange(todayStr)
    } else if (availableDates.length > 0) {
      onDateChange(availableDates[0]) // Latest available date
    }
  }

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDateLong = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
  }

  const isToday = (dateStr: string) => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const todayStr = `${year}-${month}-${day}`
    return dateStr === todayStr
  }

  const canGoPrevious = () => {
    const currentIndex = availableDates.indexOf(selectedDate)
    return currentIndex < availableDates.length - 1
  }

  const canGoNext = () => {
    const currentIndex = availableDates.indexOf(selectedDate)
    return currentIndex > 0
  }

  if (loading) {
    return (
      <div className="date-selector">
        <div className="date-selector-loading">Loading dates...</div>
      </div>
    )
  }

  return (
    <div className="date-selector">
      <div className="date-navigation">
        <button 
          onClick={goToPreviousDate}
          disabled={!canGoPrevious()}
          className="nav-button"
          title="Previous day"
        >
          ◀
        </button>

        <div className="date-display">
          <div className="current-date">
            <div className="date-english">
              {formatDate(selectedDate)}
              {isToday(selectedDate) && <span className="today-badge">Today</span>}
            </div>
            <div className="date-long">
              {formatDateLong(selectedDate)}
            </div>
          </div>
        </div>

        <button 
          onClick={goToNextDate}
          disabled={!canGoNext()}
          className="nav-button"
          title="Next day"
        >
          ▶
        </button>
      </div>

      <div className="date-actions">
        <button onClick={goToToday} className="today-button">
          📅 Today
        </button>
        
        <select 
          value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)}
          className="date-dropdown"
        >
          {availableDates.map(date => (
            <option key={date} value={date}>
              {formatDate(date)}
              {isToday(date) ? ' (Today)' : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="available-dates-info">
        {availableDates.length} episodes available
      </div>
    </div>
  )
}

export default DateSelector