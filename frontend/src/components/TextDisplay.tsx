import { useState, useEffect } from 'react'
import './TextDisplay.css'
import usePlaybackMemory from '../hooks/usePlaybackMemory'

interface TextDisplayProps {
  englishText: string
  chineseText: string
}

type DisplayMode = 'english' | 'chinese' | 'bilingual'

const TextDisplay: React.FC<TextDisplayProps> = ({ englishText, chineseText }) => {
  // Use playback memory functionality
  const {
    textDisplayMode,
    setTextDisplayMode,
    fontSize,
    setFontSize: setMemoryFontSize
  } = usePlaybackMemory()
  
  // Local state for UI responsiveness
  const [displayMode, setDisplayMode] = useState<DisplayMode>(textDisplayMode)
  const [localFontSize, setLocalFontSize] = useState(fontSize)
  
  // Sync settings from memory to local state
  useEffect(() => {
    setDisplayMode(textDisplayMode)
    setLocalFontSize(fontSize)
  }, [textDisplayMode, fontSize])

  const handleCopyText = () => {
    let textToCopy = ''
    switch (displayMode) {
      case 'english':
        textToCopy = englishText
        break
      case 'chinese':
        textToCopy = chineseText
        break
      case 'bilingual':
        textToCopy = `${englishText}\n\n${chineseText}`
        break
    }
    
    navigator.clipboard.writeText(textToCopy).then(() => {
      // Could add a toast notification here
      console.log('Text copied to clipboard')
    }).catch(err => {
      console.error('Failed to copy text:', err)
    })
  }

  const adjustFontSize = (change: number) => {
    const newSize = Math.max(12, Math.min(24, localFontSize + change))
    setLocalFontSize(newSize)
    setMemoryFontSize(newSize)
  }
  
  const handleDisplayModeChange = (mode: DisplayMode) => {
    setDisplayMode(mode)
    setTextDisplayMode(mode)
  }

  const renderBilingualText = () => {
    const englishSentences = englishText.split(/(?<=[.!?])\s+/).filter(s => s.trim())
    const chineseSentences = chineseText.split(/(?<=[。！？])\s*/).filter(s => s.trim())
    
    const maxLength = Math.max(englishSentences.length, chineseSentences.length)
    
    return (
      <div className="bilingual-content">
        {Array.from({ length: maxLength }, (_, i) => (
          <div key={i} className="bilingual-pair">
            <p className="english-sentence">
              {englishSentences[i] || ''}
            </p>
            <p className="chinese-sentence">
              {chineseSentences[i] || ''}
            </p>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="text-display">
      <div className="text-controls">
        <div className="display-mode-tabs">
          <button
            className={`tab-button ${displayMode === 'english' ? 'active' : ''}`}
            onClick={() => handleDisplayModeChange('english')}
          >
            English
          </button>
          <button
            className={`tab-button ${displayMode === 'chinese' ? 'active' : ''}`}
            onClick={() => handleDisplayModeChange('chinese')}
          >
            Chinese
          </button>
          <button
            className={`tab-button ${displayMode === 'bilingual' ? 'active' : ''}`}
            onClick={() => handleDisplayModeChange('bilingual')}
          >
            Bilingual
          </button>
        </div>

        <div className="text-tools">
          <div className="font-size-controls">
            <button onClick={() => adjustFontSize(-2)}>A-</button>
            <span className="font-size-display">{localFontSize}px</span>
            <button onClick={() => adjustFontSize(2)}>A+</button>
          </div>
          
          <button onClick={handleCopyText} className="copy-button">
            📋 Copy
          </button>
        </div>
      </div>

      <div 
        className="text-content" 
        style={{ fontSize: `${localFontSize}px` }}
      >
        {displayMode === 'english' && (
          <div className="english-content">
            <p>{englishText}</p>
          </div>
        )}

        {displayMode === 'chinese' && (
          <div className="chinese-content">
            <p>{chineseText}</p>
          </div>
        )}

        {displayMode === 'bilingual' && renderBilingualText()}
      </div>
    </div>
  )
}

export default TextDisplay