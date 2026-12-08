import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { LOAD_SECONDS_FIRST, LOAD_SECONDS_REPEAT } from '../config'
import Atmosphere from '../components/Atmosphere'
import { LOADING_LINES } from '../content'
import { assetList, onPreloadProgress, startPreload } from '../lib/assets'
import './Scenes.css'
import './Opening.css'

const HEART =
  'M100 170 C 40 130, 10 90, 20 55 C 28 28, 60 18, 85 40 C 92 47, 98 55, 100 62 C 102 55, 108 47, 115 40 C 140 18, 172 28, 180 55 C 190 90, 160 130, 100 170 Z'
const SEALED_KEY = 'fizz-sealed-v1'

function minSeconds() {
  if (new URLSearchParams(location.search).has('fast')) return 0.5 // dev shortcut: add ?fast to the URL
  try {
    return localStorage.getItem(SEALED_KEY) ? LOAD_SECONDS_REPEAT : LOAD_SECONDS_FIRST
  } catch {
    return LOAD_SECONDS_FIRST
  }
}

/** Waits for BOTH: the minimum time and every asset really being saved on the device. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [min] = useState(minSeconds)
  const [real, setReal] = useState(0)
  const [ready, setReady] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    let alive = true
    const off = onPreloadProgress((p) => alive && setReal(p))
    startPreload(assetList()).then(() => alive && setReady(true))
    const t0 = performance.now()
    const id = setInterval(() => setElapsed((performance.now() - t0) / 1000), 100)
    return () => {
      alive = false
      off()
      clearInterval(id)
    }
  }, [])

  const timeP = Math.min(1, elapsed / min)
  const shown = Math.min(ready ? 1 : real, timeP)
  const done = ready && timeP >= 1

  useEffect(() => {
    if (!done) return
    try {
      localStorage.setItem(SEALED_KEY, '1')
    } catch {
      /* ignore */
    }
    const t = setTimeout(onDone, 1100)
    return () => clearTimeout(t)
  }, [done, onDone])

  const lineIndex = Math.min(LOADING_LINES.length - 1, Math.floor(shown * LOADING_LINES.length))
  const pct = Math.round(shown * 100)

  return (
    <main className="loader" data-leaving={done}>
      <Atmosphere burst={done ? 1 : 0} hearts={12} />
      <div className="loader-wrap">
        <div className="loader-orbit" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <i key={k} style={{ '--k': k } as CSSProperties} />
          ))}
        </div>
      <svg viewBox="0 0 200 180" className="loader-heart" aria-hidden="true">
        <defs>
          <linearGradient id="loader-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8a4b5" />
            <stop offset="100%" stopColor="#b83a5e" />
          </linearGradient>
          <clipPath id="loader-clip">
            <path d={HEART} />
          </clipPath>
        </defs>
        <path d={HEART} fill="rgba(196,96,122,0.08)" />
        <g clipPath="url(#loader-clip)">
          <rect x="0" width="200" height="190" y={185 - shown * 190} fill="url(#loader-fill)" className="loader-rise" />
        </g>
        <path d={HEART} fill="none" stroke="#e8a4b5" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      </div>

      <p className="loader-pct">{pct}%</p>
      <p className="loader-line" key={lineIndex}>
        {done ? 'ready.' : LOADING_LINES[lineIndex]}
      </p>
      <p className="loader-note">
        keep this open for a moment. after this it works even without internet.
      </p>
    </main>
  )
}
