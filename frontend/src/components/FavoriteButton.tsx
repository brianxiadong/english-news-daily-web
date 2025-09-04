import React from 'react'
import './FavoriteButton.css'

interface FavoriteButtonProps {
  isFavorite: boolean
  onToggle: () => void
  disabled?: boolean
  size?: 'small' | 'medium' | 'large'
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  isFavorite,
  onToggle,
  disabled = false,
  size = 'medium'
}) => {
  return (
    <button
      className={`favorite-button ${size} ${isFavorite ? 'favorited' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={onToggle}
      disabled={disabled}
      title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
      aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
    >
      <svg
        className="favorite-icon"
        viewBox="0 0 24 24"
        fill={isFavorite ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
      </svg>
      <span className="favorite-text">
        {isFavorite ? 'Favorited' : 'Favorite'}
      </span>
    </button>
  )
}

export default FavoriteButton