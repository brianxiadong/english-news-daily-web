import React, { useState, useEffect, useRef } from 'react'
import useSearchCache from '../hooks/useSearchCache'
import './SearchBox.css'

interface SearchResult {
  date: string
  title: string
  englishText: string
  chineseText: string
  matchedText: string
  score: number
}

interface SearchBoxProps {
  onResultSelect?: (date: string) => void
  onClose?: () => void
}

const SearchBox: React.FC<SearchBoxProps> = ({ onResultSelect, onClose }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [showResults, setShowResults] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchTimeoutRef = useRef<number | null>(null)
  
  const { search, isLoading, getError } = useSearchCache()

  useEffect(() => {
    // Auto focus on search box
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      setShowResults(false)
      return
    }
    
    try {
      const searchState = await search(searchQuery)
      setResults(searchState.results)
      setShowResults(true)
    } catch (err) {
      console.error('Search error:', err)
      setResults([])
      setShowResults(true)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    
    // Clear previous search timer
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    // Set new search timer (debounce)
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value)
    }, 300)
  }

  const handleResultClick = (date: string) => {
    if (onResultSelect) {
      onResultSelect(date)
    }
    if (onClose) {
      onClose()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (onClose) {
        onClose()
      }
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

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text
    
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="search-highlight">{part}</mark>
      ) : (
        part
      )
    )
  }

  return (
    <div className="search-box">
      <div className="search-header">
        <div className="search-input-container">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search news content..."
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          {isLoading(query) && (
            <div className="search-loading">
              <svg className="loading-spinner" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="32" strokeDashoffset="32">
                  <animate attributeName="stroke-dashoffset" dur="1s" values="32;0;32" repeatCount="indefinite" />
                </circle>
              </svg>
            </div>
          )}
        </div>
        
        {onClose && (
          <button className="close-button" onClick={onClose} aria-label="Close search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
      </div>
      
      {showResults && (
        <div className="search-results">
          {getError(query) && (
            <div className="search-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
              <span>{getError(query)}</span>
            </div>
          )}
          
          {!getError(query) && results.length === 0 && query.trim() && !isLoading(query) && (
            <div className="search-empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              <p>No relevant content found</p>
              <span>Try searching with different keywords</span>
            </div>
          )}
          
          {results.length > 0 && (
            <>
              <div className="search-results-header">
                <span>Found {results.length} relevant results</span>
              </div>
              
              <div className="search-results-list">
                {results.map((result) => (
                  <div 
                    key={result.date} 
                    className="search-result-item"
                    onClick={() => handleResultClick(result.date)}
                  >
                    <div className="result-date">{formatDate(result.date)}</div>
                    <div className="result-content">
                      <div className="result-matched-text">
                        {highlightText(result.matchedText, query)}
                      </div>
                    </div>
                    <div className="result-score">
                      Match: {Math.round(result.score * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchBox