import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { OPEN_WHEN, OPEN_WHEN_SUB, OPEN_WHEN_TITLE } from '../content2'
import './Scenes.css'
import './OpenWhen.css'

/** Little sealed envelopes. Tap one to read the letter inside. */
export default function OpenWhen({ onNext }: { onNext: () => void }) {
  const [opened, setOpened] = useState<number[]>([])
  const [active, setActive] = useState<number | null>(null)
  const total = OPEN_WHEN.length
  const all = opened.length >= total

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (active === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [active])

  const open = (i: number) => {
    if ('vibrate' in navigator) navigator.vibrate?.(12)
    setOpened((o) => (o.includes(i) ? o : [...o, i]))
    setActive(i)
  }

  return (
    <main className="ow">
      <header className="ow-head">
        <h2 className="ow-title">{OPEN_WHEN_TITLE}</h2>
        <p className="ow-sub">{OPEN_WHEN_SUB}</p>
      </header>

      <div className="ow-grid">
        {OPEN_WHEN.map((item, i) => (
          <button
            key={i}
            type="button"
            className="ow-env"
            data-opened={opened.includes(i)}
            style={{ '--i': i, '--tilt': `${[-2.5, 2, 1.5, -2][i % 4]}deg` } as CSSProperties}
            onClick={() => open(i)}
            aria-label={`Open when ${item.label}`}
          >
            <span className="ow-paper" />
            <svg className="ow-body" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
              <polygon points="0,0 152,112 0,200" fill="#d28fa3" />
              <polygon points="300,0 148,112 300,200" fill="#cc889c" />
              <polygon points="0,200 150,104 300,200" fill="#dba2b2" />
            </svg>
            <span className="ow-flap" />
            <span className="ow-seal">♥</span>
            <span className="ow-label">
              <em>open when</em>
              {item.label}
            </span>
          </button>
        ))}
      </div>

      <p className="ow-count">{opened.length} / {total} opened</p>

      <button type="button" className="story-next ow-next" data-ready={all} onClick={onNext}>
        continue <span aria-hidden="true">→</span>
      </button>

      {createPortal(
        <div className="ow-modal" data-open={active !== null} onClick={() => setActive(null)} role="dialog" aria-modal="true" aria-hidden={active === null}>
          {active !== null && (
            <div className="ow-note" onClick={(e) => e.stopPropagation()}>
              <p className="ow-note-kicker">open when</p>
              <h3 className="ow-note-title">{OPEN_WHEN[active].label}</h3>
              <p className="ow-note-text">{OPEN_WHEN[active].note}</p>
              <button type="button" className="ow-note-close" onClick={() => setActive(null)}>
                close
              </button>
            </div>
          )}
        </div>,
        document.body,
      )}
    </main>
  )
}
