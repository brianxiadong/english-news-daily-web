import React from 'react'
import './FavoritesList.css'
import useFavorites from '../hooks/useFavorites'

interface FavoritesListProps {
  onDateSelect?: (date: string) => void
  onClose?: () => void
}

const FavoritesList: React.FC<FavoritesListProps> = ({ onDateSelect, onClose }) => {
  const { favorites, removeFavorite } = useFavorites()

  const handleDateClick = (date: string) => {
    if (onDateSelect) {
      onDateSelect(date)
    }
    if (onClose) {
      onClose()
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
  }

  const formatAddedTime = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      return 'Just favorited'
    } else if (diffInHours < 24) {
      return `Favorited ${diffInHours} hours ago`
    } else {
      const diffInDays = Math.floor(diffInHours / 24)
      if (diffInDays < 7) {
        return `Favorited ${diffInDays} days ago`
      } else {
        return date.toLocaleDateString('en-US')
      }
    }
  }

  if (favorites.length === 0) {
    return (
      <div className="favorites-list">
        <div className="favorites-header">
          <h3>My Favorites</h3>
          {onClose && (
            <button className="close-button" onClick={onClose} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
        <div className="favorites-empty">
          <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
          <p>No favorites yet</p>
          <span>Click the favorite button next to news to add favorites</span>
        </div>
      </div>
    )
  }

  return (
    <div className="favorites-list">
      <div className="favorites-header">
        <h3>My Favorites ({favorites.length})</h3>
        {onClose && (
          <button className="close-button" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
      </div>
      
      <div className="favorites-content">
        {favorites.map((favorite) => (
          <div key={favorite.date} className="favorite-item">
            <div className="favorite-main" onClick={() => handleDateClick(favorite.date)}>
              <div className="favorite-info">
                <h4 className="favorite-title">{favorite.title}</h4>
                <p className="favorite-date">{formatDate(favorite.date)}</p>
                {favorite.excerpt && (
                  <p className="favorite-excerpt">{favorite.excerpt}</p>
                )}
                <span className="favorite-added-time">{formatAddedTime(favorite.addedAt)}</span>
              </div>
            </div>
            
            <button
              className="remove-button"
              onClick={(e) => {
                e.stopPropagation()
                removeFavorite(favorite.date)
              }}
              title="Remove from favorites"
              aria-label="Remove from favorites"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3,6 5,6 21,6"></polyline>
                <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FavoritesList