import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import Atmosphere from '../components/Atmosphere'
import { PROLOGUE } from '../content'
import './Scenes.css'
import './Opening.css'

const LINE_SECONDS = 3.2
const HEART =
  'M100 170 C 40 130, 10 90, 20 55 C 28 28, 60 18, 85 40 C 92 47, 98 55, 100 62 C 102 55, 108 47, 115 40 C 140 18, 172 28, 180 55 C 190 90, 160 130, 100 170 Z'

/** Chapter 1: lines appear and fade one by one, then the heart draws itself. */
export default function Prologue({ onNext }: { onNext: () => void }) {
  const end = 0.8 + PROLOGUE.length * LINE_SECONDS
  const [burst, setBurst] = useState(0)

  // when the heart finishes drawing, hearts burst out of it
  useEffect(() => {
    const t = window.setTimeout(() => setBurst(1), (end + 2.2) * 1000)
    return () => window.clearTimeout(t)
  }, [end])

  return (
    <main className="prologue">
      <Atmosphere burst={burst} />
      <div className="prologue-lines">
        {PROLOGUE.map((line, i) => (
          <p
            key={i}
            className={i === PROLOGUE.length - 1 ? 'prologue-line is-last' : 'prologue-line'}
            style={{ '--d': `${0.8 + i * LINE_SECONDS}s`, '--len': `${LINE_SECONDS}s` } as CSSProperties}
          >
            {line.split(' ').map((word, w) => (
              <span key={w} className="w" style={{ '--w': `${w * 0.13}s` } as CSSProperties}>
                {word}
              </span>
            ))}
          </p>
        ))}
      </div>

      <div className="prologue-heartwrap" style={{ '--d': `${end}s` } as CSSProperties}>
        <i className="prologue-ring" />
        <i className="prologue-ring r2" />
        <i className="prologue-ring r3" />
        <svg viewBox="0 0 200 180" className="prologue-heart" aria-hidden="true">
          <path d={HEART} className="prologue-heart-fill" />
          <path d={HEART} className="prologue-heart-line" />
        </svg>
      </div>

      <button
        type="button"
        className="scene-btn prologue-next"
        style={{ '--d': `${end + 2.4}s` } as CSSProperties}
        onClick={onNext}
      >
        tap to continue
      </button>

      <button type="button" className="prologue-skip" onClick={onNext}>
        skip
      </button>
    </main>
  )
}
