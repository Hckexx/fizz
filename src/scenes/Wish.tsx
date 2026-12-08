import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { CANDLES, WISH_BLOW, WISH_DONE, WISH_INTRO } from '../content'
import { startBlowDetection } from '../lib/blow'
import { setMusicVolume } from '../lib/music'
import './Wish.css'

type Phase = 'intro' | 'blow' | 'out'
const MS_PER_CANDLE = 260 // blowing time needed to put out each candle

const candleX = (i: number, n: number) => (n === 1 ? 50 : 24 + (i * 52) / (n - 1))

/** Chapter 5: make a wish, then blow out the candles (microphone or tap). */
export default function Wish({ onNext }: { onNext: () => void }) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [lit, setLit] = useState<boolean[]>(() => Array.from({ length: CANDLES }, () => true))
  const [micOn, setMicOn] = useState(false)
  const [canWish, setCanWish] = useState(false)
  const litRef = useRef(lit)

  useEffect(() => {
    window.scrollTo(0, 0)
    const t = window.setTimeout(() => setCanWish(true), 4200)
    return () => window.clearTimeout(t)
  }, [])

  const putOut = useCallback((index: number) => {
    if (!litRef.current[index]) return
    const next = litRef.current.map((v, i) => (i === index ? false : v))
    litRef.current = next
    setLit(next)
    if ('vibrate' in navigator) navigator.vibrate?.(14)
    if (next.every((v) => !v)) setPhase('out')
  }, [])

  // listen for blowing while the candles are lit
  useEffect(() => {
    if (phase !== 'blow') return
    setMusicVolume(0.12, 800) // keep the song out of the microphone
    let detector: { stop: () => void } | null = null
    let cancelled = false
    startBlowDetection((blowMs) => {
      const target = Math.min(CANDLES, Math.floor(blowMs / MS_PER_CANDLE))
      for (let i = 0; i < target; i++) putOut(i)
    }).then((d) => {
      if (cancelled) d?.stop()
      else {
        detector = d
        setMicOn(d !== null)
      }
    })
    return () => {
      cancelled = true
      detector?.stop()
    }
  }, [phase, putOut])

  // after the last flame, a moment of quiet, then on to the finale
  useEffect(() => {
    if (phase !== 'out') return
    const t = window.setTimeout(onNext, 5200)
    return () => window.clearTimeout(t)
  }, [phase, onNext])

  const litCount = lit.filter(Boolean).length
  const message = phase === 'intro' ? WISH_INTRO : phase === 'blow' ? WISH_BLOW : WISH_DONE
  const hint =
    phase === 'blow' ? (micOn ? 'blow into your phone, or tap the flames' : 'tap the flames to blow them out') : ''

  return (
    <main className="wish" data-phase={phase}>
      <div className="wish-glow" style={{ opacity: litCount / CANDLES } as CSSProperties} />

      <p className="wish-msg" key={phase}>
        {message}
      </p>

      <div className="cake" style={{ '--cw': 'min(78vw, 340px, 40dvh * 1.15)' } as CSSProperties}>
        <svg viewBox="0 0 300 260" className="cake-svg" aria-hidden="true">
          <defs>
            <linearGradient id="cake-bot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e8a4b5" />
              <stop offset="1" stopColor="#b85d76" />
            </linearGradient>
            <linearGradient id="cake-top" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fbe7df" />
              <stop offset="1" stopColor="#efc9c9" />
            </linearGradient>
          </defs>
          <ellipse cx="150" cy="240" rx="138" ry="14" fill="rgba(0,0,0,0.45)" />
          <ellipse cx="150" cy="232" rx="132" ry="12" fill="#2a171e" stroke="rgba(232,164,181,0.4)" />
          {/* bottom tier */}
          <path d="M22 152 h256 v72 a8 8 0 0 1 -8 8 h-240 a8 8 0 0 1 -8 -8 z" fill="url(#cake-bot)" />
          <path d="M22 152 h256 v14 c-12 10 -22 -4 -36 8 c-12 10 -22 -6 -34 6 c-14 10 -22 -6 -36 6 c-12 10 -22 -6 -36 6 c-14 10 -24 -6 -38 6 c-12 10 -22 -4 -36 8 z" fill="#fbe7df" />
          {[44, 84, 124, 176, 216, 256].map((x, i) => (
            <circle key={x} cx={x} cy={196 + (i % 2) * 10} r="4" fill="#fbe7df" opacity="0.75" />
          ))}
          {/* top tier */}
          <path d="M62 100 h176 v52 h-176 z" fill="url(#cake-top)" />
          <path d="M62 100 h176 v12 c-10 9 -18 -3 -30 7 c-11 9 -19 -5 -30 5 c-12 9 -19 -5 -30 5 c-11 9 -19 -4 -30 6 c-11 8 -19 -4 -26 5 z" fill="#c4607a" opacity="0.9" />
          <ellipse cx="150" cy="100" rx="88" ry="8" fill="#fff3ee" />
          <path d="M150 140 c-9 -6 -14 -11 -11 -16 c3 -4 8 -2 11 2 c3 -4 8 -6 11 -2 c3 5 -2 10 -11 16 z" fill="#c4607a" transform="translate(0,4)" />
        </svg>

        {lit.map((isLit, i) => (
          <button
            key={i}
            type="button"
            className="candle"
            data-lit={isLit}
            disabled={phase === 'intro' || !isLit}
            onClick={() => putOut(i)}
            style={{ left: `${candleX(i, CANDLES)}%`, '--i': i } as CSSProperties}
            aria-label={isLit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} is out`}
          >
            <span className="flame" />
            <span className="wick" />
            <span className="stick" />
            <span className="smoke" />
          </button>
        ))}
      </div>

      <div className="wish-bottom">
        {phase === 'intro' && (
          <button type="button" className="wish-btn" data-show={canWish} onClick={() => setPhase('blow')} tabIndex={canWish ? 0 : -1}>
            i made my wish
          </button>
        )}
        <p className="wish-hint" data-show={hint !== ''}>
          {hint || ' '}
        </p>
      </div>
    </main>
  )
}
