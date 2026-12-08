import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { REASONS, REASONS_FINAL, REASONS_SUB, REASONS_TITLE } from '../content'
import { useInView } from '../hooks/useInView'
import './Reasons.css'

const TILTS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5, -3.5, 2]
const HEART_PATH =
  'M100 170 C 40 130, 10 90, 20 55 C 28 28, 60 18, 85 40 C 92 47, 98 55, 100 62 C 102 55, 108 47, 115 40 C 140 18, 172 28, 180 55 C 190 90, 160 130, 100 170 Z'

function ReasonCard({ text, index, onFirstFlip }: { text: string; index: number; onFirstFlip: () => void }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.2)
  const [flipped, setFlipped] = useState(false)
  const [burst, setBurst] = useState(0)
  const everFlipped = useRef(false)
  const timer = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const flip = () => {
    if ('vibrate' in navigator) navigator.vibrate?.(10)
    const next = !flipped
    setFlipped(next)
    if (next) {
      setBurst((b) => b + 1)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setBurst(0), 1300)
    }
    if (!everFlipped.current) {
      everFlipped.current = true
      onFirstFlip()
    }
  }

  return (
    <div
      ref={ref}
      className="rcard-slot"
      data-seen={seen}
      style={{ '--tilt': `${TILTS[index % TILTS.length]}deg`, '--i': index % 2, '--float': `${(index % 5) * 0.7}s` } as CSSProperties}
    >
      <button type="button" className="rcard" data-flipped={flipped} onClick={flip} aria-label={`Reason ${index + 1}`}>
        <span className="rcard-inner">
          <span className="rcard-face rcard-front">
            <svg viewBox="0 0 200 180" className="rcard-heart" aria-hidden="true">
              <path d={HEART_PATH} fill="rgba(196,96,122,0.12)" stroke="#e8a4b5" strokeWidth="2" strokeLinejoin="round" />
            </svg>
            <span className="rcard-num">{String(index + 1).padStart(2, '0')}</span>
          </span>
          <span className="rcard-face rcard-back">
            <span className="rcard-text">{text}</span>
          </span>
        </span>
        {burst > 0 &&
          Array.from({ length: 8 }, (_, k) => (
            <i
              key={`${burst}-${k}`}
              className="burst-heart"
              style={{ '--dx': `${Math.cos((k / 8) * Math.PI * 2) * 70}px`, '--dy': `${Math.sin((k / 8) * Math.PI * 2) * 70 - 20}px`, '--r': `${(k - 4) * 14}deg` } as CSSProperties}
            />
          ))}
      </button>
    </div>
  )
}

/** Chapter 3: tap each card to flip it and read a reason. */
export default function Reasons({ onNext }: { onNext: () => void }) {
  const [opened, setOpened] = useState(0)
  const finalRef = useRef<HTMLDivElement>(null)
  const total = REASONS.length
  const all = opened >= total

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!all) return
    const t = window.setTimeout(() => finalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 1200)
    return () => window.clearTimeout(t)
  }, [all])

  return (
    <main className="reasons">
      <header className="reasons-head">
        <h2 className="reasons-title">{REASONS_TITLE}</h2>
        <p className="reasons-sub">{REASONS_SUB}</p>
      </header>

      <div className="reasons-grid">
        {REASONS.map((text, i) => (
          <ReasonCard key={i} text={text} index={i} onFirstFlip={() => setOpened((n) => n + 1)} />
        ))}
      </div>

      <div ref={finalRef} className="reasons-final" data-show={all}>
        <p className="reasons-final-text">{REASONS_FINAL}</p>
        <button type="button" className="reasons-next" onClick={onNext} tabIndex={all ? 0 : -1}>
          continue <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="reasons-counter" data-done={all} aria-live="polite">
        {Math.min(opened, total)} / {total}
      </div>
    </main>
  )
}
