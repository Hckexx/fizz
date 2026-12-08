import { useEffect, useMemo, useState } from 'react'
import { TOGETHER_NOTE, TOGETHER_SINCE, TOGETHER_TITLE } from '../content2'
import { useNow } from '../hooks/useCountdown'
import './Scenes.css'
import './Together.css'

const DAY = 86400000
const fmt = (n: number) => Math.floor(n).toLocaleString('en-IN')
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')

/** A live counter of the time you've been together. The numbers count up from zero when the page opens. */
export default function Together({ onNext }: { onNext: () => void }) {
  const since = useMemo(() => new Date(TOGETHER_SINCE).getTime(), [])
  const now = useNow(1000)
  const valid = Number.isFinite(since) && since < now
  const diff = valid ? now - since : 0

  const [intro, setIntro] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0,
  )
  useEffect(() => {
    let raf = 0
    let t0 = 0
    const tick = (t: number) => {
      if (!t0) t0 = t
      const k = Math.min(1, (t - t0) / 3400)
      setIntro(1 - Math.pow(1 - k, 3))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const ms = diff * intro
  const days = ms / DAY
  const hours = (ms / 3600000) % 24
  const mins = (ms / 60000) % 60
  const secs = (ms / 1000) % 60
  const weeks = days / 7
  const beats = (ms / 60000) * 72 // roughly 72 beats a minute

  const sinceLabel = valid
    ? new Date(since).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).toLowerCase()
    : ''

  return (
    <main className="together">
      <p className="together-kicker">{TOGETHER_TITLE}</p>

      <div className="together-days">
        <span className="together-big">{fmt(days)}</span>
        <span className="together-unit">days</span>
      </div>

      <div className="together-clock" aria-hidden="true">
        <span>{pad(hours)}</span>
        <i>:</i>
        <span>{pad(mins)}</span>
        <i>:</i>
        <span>{pad(secs)}</span>
      </div>
      <p className="together-clock-label">hours · minutes · seconds</p>

      <div className="together-stats">
        <div>
          <b>{fmt(weeks)}</b>
          <span>weeks</span>
        </div>
        <div>
          <b>{fmt(days * 24)}</b>
          <span>hours</span>
        </div>
        <div>
          <b>{fmt(beats)}</b>
          <span>heartbeats*</span>
        </div>
      </div>
      <p className="together-fine">*roughly. mine skip a few around you.</p>

      {sinceLabel && <p className="together-since">since {sinceLabel}</p>}
      <p className="together-note">{TOGETHER_NOTE}</p>

      <button type="button" className="story-next together-next" onClick={onNext}>
        continue <span aria-hidden="true">→</span>
      </button>
    </main>
  )
}
