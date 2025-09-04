import React from 'react'
import './ErrorBoundary.css'

interface ErrorDisplayProps {
  error: string
  onRetry?: () => void
  retryCount?: number
  maxRetries?: number
  showRetryButton?: boolean
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ 
  error, 
  onRetry, 
  retryCount = 0, 
  maxRetries = 3,
  showRetryButton = true 
}) => {
  const getErrorMessage = (error: string) => {
    if (error.includes('Failed to fetch') || error.includes('NetworkError')) {
      return {
        title: 'Network Connection Error',
      message: 'Unable to connect to server, please check your network connection',
        icon: '🌐'
      }
    }
    
    if (error.includes('404') || error.includes('Not Found')) {
      return {
        title: 'Content Not Found',
      message: 'News content for this date is temporarily unavailable',
        icon: '📰'
      }
    }
    
    if (error.includes('500') || error.includes('Internal Server Error')) {
      return {
        title: 'Server Error',
      message: 'Server is temporarily experiencing issues, please try again later',
        icon: '⚙️'
      }
    }
    
    return {
      title: 'Loading Failed',
      message: error || 'An unknown error occurred, please retry',
      icon: '⚠️'
    }
  }

  const errorInfo = getErrorMessage(error)
  const canRetry = showRetryButton && onRetry && retryCount < maxRetries

  return (
    <div className="error-container">
      <div className="error-content">
        <div className="error-icon">{errorInfo.icon}</div>
        <h3 className="error-title">{errorInfo.title}</h3>
        <p className="error-message">{errorInfo.message}</p>
        
        {retryCount > 0 && (
          <p className="retry-info">
            Retried {retryCount} times {maxRetries > 0 && `(max ${maxRetries} times)`}
          </p>
        )}
        
        <div className="error-actions">
          {canRetry && (
            <button 
              className="retry-button"
              onClick={onRetry}
              disabled={retryCount >= maxRetries}
            >
              🔄 Retry
            </button>
          )}
          
          <button 
            className="refresh-button"
            onClick={() => window.location.reload()}
          >
            🔃 Refresh Page
          </button>
        </div>
        
        {retryCount >= maxRetries && (
          <div className="max-retry-message">
            <p>Maximum retry attempts reached, please try again later or refresh the page</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ErrorDisplay