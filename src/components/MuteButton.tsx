import { toggleMute, useMusic } from '../lib/music'
import './MuteButton.css'

export default function MuteButton() {
  const { playing, muted } = useMusic()
  if (!playing) return null
  return (
    <button type="button" className="mute-btn" onClick={toggleMute} aria-label={muted ? 'Turn music on' : 'Mute music'}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />}
      </svg>
    </button>
  )
}
