import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import Fireworks from '../components/Fireworks'
import { NAME, TARGET } from '../config'
import { FINALE_LINES, FINALE_SECRET, FINALE_SECRET_BUTTON, FINALE_TITLE } from '../content'
import { setMusicVolume } from '../lib/music'
import './Finale.css'

const pad = (n: number) => String(n).padStart(2, '0')
const DATE = `${pad(TARGET.getDate())} · ${pad(TARGET.getMonth() + 1)} · ${TARGET.getFullYear()}`

const LINES_START = 6.2 // seconds
const LINE_GAP = 2.3

/** Chapter 6: the finale. Fireworks, the big message, and a hidden bonus. */
export default function Finale({ onRestart }: { onRestart: () => void }) {
  const [secret, setSecret] = useState(false)
  const actionsAt = LINES_START + FINALE_LINES.length * LINE_GAP + 0.6

  useEffect(() => {
    window.scrollTo(0, 0)
    setMusicVolume(0.95, 4000) // let the song swell
  }, [])

  useEffect(() => {
    if (!secret) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSecret(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [secret])

  return (
    <main className="finale">
      <Fireworks />

      <div className="finale-content">
        <p className="finale-title">
          {FINALE_TITLE.split(' ').map((word, i) => (
            <span key={i} style={{ '--d': `${1.2 + i * 0.6}s` } as CSSProperties}>
              {word}{' '}
            </span>
          ))}
        </p>

        <h1 className="finale-name" aria-label={NAME}>
          {NAME}
        </h1>

        <p className="finale-date">{DATE}</p>

        <div className="finale-lines">
          {FINALE_LINES.map((line, i) => (
            <p key={i} className="finale-line" style={{ '--d': `${LINES_START + i * LINE_GAP}s` } as CSSProperties}>
              {line}
            </p>
          ))}
        </div>

        <div className="finale-actions" style={{ '--d': `${actionsAt}s` } as CSSProperties}>
          <button type="button" className="finale-secret" onClick={() => setSecret(true)}>
            {FINALE_SECRET_BUTTON}
          </button>
          <button type="button" className="finale-replay" onClick={onRestart}>
            ↺ watch again
          </button>
        </div>
      </div>

      <div className="secret" data-open={secret} onClick={() => setSecret(false)} aria-hidden={!secret}>
        <div className="secret-card" onClick={(e) => e.stopPropagation()}>
          <p className="secret-title">{FINALE_SECRET.title}</p>
          <p className="secret-text">{FINALE_SECRET.text}</p>
          <button type="button" className="secret-close" onClick={() => setSecret(false)} tabIndex={secret ? 0 : -1}>
            close
          </button>
        </div>
      </div>
    </main>
  )
}
