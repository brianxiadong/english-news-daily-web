import { useEffect, useCallback } from 'react'

interface KeyboardShortcutsProps {
  onPlayPause?: () => void
  onSeekForward?: () => void
  onSeekBackward?: () => void
  onVolumeUp?: () => void
  onVolumeDown?: () => void
  onSpeedUp?: () => void
  onSpeedDown?: () => void
  disabled?: boolean
}

const useKeyboardShortcuts = ({
  onPlayPause,
  onSeekForward,
  onSeekBackward,
  onVolumeUp,
  onVolumeDown,
  onSpeedUp,
  onSpeedDown,
  disabled = false
}: KeyboardShortcutsProps) => {
  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    // Don't handle shortcuts if user is typing in input fields
    const target = event.target as HTMLElement
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.contentEditable === 'true' ||
      disabled
    ) {
      return
    }

    // Prevent default behavior (like page scrolling)
    const preventDefault = () => {
      event.preventDefault()
      event.stopPropagation()
    }

    switch (event.code) {
      case 'Space':
        preventDefault()
        onPlayPause?.()
        break
        
      case 'ArrowLeft':
        preventDefault()
        onSeekBackward?.()
        break
        
      case 'ArrowRight':
        preventDefault()
        onSeekForward?.()
        break
        
      case 'ArrowUp':
        if (event.shiftKey) {
          preventDefault()
          onVolumeUp?.()
        }
        break
        
      case 'ArrowDown':
        if (event.shiftKey) {
          preventDefault()
          onVolumeDown?.()
        }
        break
        
      case 'Period': // >
        if (event.shiftKey) {
          preventDefault()
          onSpeedUp?.()
        }
        break
        
      case 'Comma': // <
        if (event.shiftKey) {
          preventDefault()
          onSpeedDown?.()
        }
        break
        
      default:
        break
    }
  }, [
    onPlayPause,
    onSeekForward,
    onSeekBackward,
    onVolumeUp,
    onVolumeDown,
    onSpeedUp,
    onSpeedDown,
    disabled
  ])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress)
    
    return () => {
      document.removeEventListener('keydown', handleKeyPress)
    }
  }, [handleKeyPress])

  // Return shortcut descriptions
  const shortcuts = {
    playPause: 'Space',
    seekBackward: '← (Left Arrow)',
    seekForward: '→ (Right Arrow)',
    volumeUp: 'Shift + ↑',
    volumeDown: 'Shift + ↓',
    speedUp: 'Shift + >',
    speedDown: 'Shift + <'
  }

  return { shortcuts }
}

export default useKeyboardShortcuts