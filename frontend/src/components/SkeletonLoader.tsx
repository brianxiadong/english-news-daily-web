import React from 'react'
import './SkeletonLoader.css'

interface SkeletonLoaderProps {
  type?: 'full' | 'audio' | 'text' | 'date'
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'full' }) => {
  if (type === 'full') {
    return (
      <div className="skeleton-container">
        {/* Date Selector Skeleton */}
        <div className="skeleton-card">
          <div className="skeleton-date-header">
            <div className="skeleton-button"></div>
            <div className="skeleton-date-text"></div>
            <div className="skeleton-button"></div>
          </div>
          <div className="skeleton-date-dropdown"></div>
        </div>

        {/* Audio Player Skeleton */}
        <div className="skeleton-card">
          <div className="skeleton-audio-controls">
            <div className="skeleton-play-button"></div>
            <div className="skeleton-progress-bar"></div>
            <div className="skeleton-volume-control"></div>
          </div>
          <div className="skeleton-audio-info">
            <div className="skeleton-time"></div>
            <div className="skeleton-speed"></div>
          </div>
        </div>

        {/* Text Display Skeleton */}
        <div className="skeleton-card">
          <div className="skeleton-text-tabs">
            <div className="skeleton-tab"></div>
            <div className="skeleton-tab"></div>
            <div className="skeleton-tab"></div>
          </div>
          <div className="skeleton-text-content">
            <div className="skeleton-line"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line skeleton-line-short"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line skeleton-line-medium"></div>
          </div>
        </div>
      </div>
    )
  }

  if (type === 'audio') {
    return (
      <div className="skeleton-card">
        <div className="skeleton-audio-controls">
          <div className="skeleton-play-button"></div>
          <div className="skeleton-progress-bar"></div>
          <div className="skeleton-volume-control"></div>
        </div>
      </div>
    )
  }

  if (type === 'text') {
    return (
      <div className="skeleton-card">
        <div className="skeleton-text-content">
          <div className="skeleton-line"></div>
          <div className="skeleton-line"></div>
          <div className="skeleton-line skeleton-line-short"></div>
        </div>
      </div>
    )
  }

  if (type === 'date') {
    return (
      <div className="skeleton-card">
        <div className="skeleton-date-header">
          <div className="skeleton-button"></div>
          <div className="skeleton-date-text"></div>
          <div className="skeleton-button"></div>
        </div>
      </div>
    )
  }

  return null
}

export default SkeletonLoader