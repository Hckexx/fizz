import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { LETTER, LOCK_UNTIL_BIRTHDAY, NAME, START, SUBTITLE_TODAY, SUBTITLE_WAITING, TARGET } from '../config'
import { getProgress, getRemaining, useNow } from '../hooks/useCountdown'
import { startMusic } from '../lib/music'
import Atmosphere from './Atmosphere'
import Countdown from './Countdown'
import Envelope from './Envelope'
import type { EnvelopeStage } from './Envelope'
import LetterReader from './LetterReader'
import TypingText from './TypingText'
import './Gate.css'
import '../scenes/Opening.css'

/** ms from tap until the envelope has finished opening and the full letter takes over */
const OPEN_DURATION = 2900

const HEART =
  'M100 170 C 40 130, 10 90, 20 55 C 28 28, 60 18, 85 40 C 92 47, 98 55, 100 62 C 102 55, 108 47, 115 40 C 140 18, 172 28, 180 55 C 190 90, 160 130, 100 170 Z'

function tap() {
  if ('vibrate' in navigator) navigator.vibrate?.(12)
}

export default function Gate({ onBegin }: { onBegin: () => void }) {
  const [stage, setStage] = useState<EnvelopeStage>('closed')
  const [typing, setTyping] = useState(false)
  const [shake, setShake] = useState(false)
  const [nudge, setNudge] = useState(false)
  const timer = useRef<number>(0)

  const now = useNow()
  const time = useMemo(() => getRemaining(TARGET, now), [now])
  const progress = getProgress(START, TARGET, now)
  const preview = useMemo(() => new URLSearchParams(location.search).has('preview'), [])
  const locked = LOCK_UNTIL_BIRTHDAY && !time.done && !preview

  useEffect(() => {
    const t = window.setTimeout(() => setTyping(true), 2600)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])
  const shakeTimer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(shakeTimer.current), [])

  const openEnvelope = () => {
    if (stage !== 'closed') return
    if (locked) {
      // not her birthday yet: the envelope shakes and says so
      if ('vibrate' in navigator) navigator.vibrate?.([20, 60, 20])
      setShake(true)
      setNudge(true)
      window.clearTimeout(shakeTimer.current)
      shakeTimer.current = window.setTimeout(() => {
        setShake(false)
        setNudge(false)
      }, 2400)
      return
    }
    tap()
    void startMusic() // this tap is what lets the browser play sound
    setStage('open')
    timer.current = window.setTimeout(() => setStage('reading'), OPEN_DURATION)
  }

  const closeLetter = () => {
    tap()
    window.clearTimeout(timer.current)
    setStage('closed')
  }

  const dim = stage !== 'closed'

  return (
    <main className="gate">
      <Atmosphere burst={stage === 'open' ? 1 : shake ? 2 : 0} hearts={20} />
      <div className="gate-dimmable" data-dim={dim}>
        <svg viewBox="0 0 200 180" className="gate-heart" aria-hidden="true">
          <defs>
            <linearGradient id="gate-rg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e8a4b5" />
              <stop offset="100%" stopColor="#c4607a" />
            </linearGradient>
          </defs>
          <path d={HEART} className="gate-heart-fill" />
          <path d={HEART} className="gate-heart-line" stroke="url(#gate-rg)" />
        </svg>

        <h1 className="gate-name" aria-label={NAME}>
          {NAME.split('').map((ch, i) => (
            <span key={i} style={{ '--d': `${1.2 + i * 0.09}s` } as CSSProperties}>
              {ch}
            </span>
          ))}
        </h1>

        <div className="gate-divider" />

        <TypingText text={time.done ? SUBTITLE_TODAY : SUBTITLE_WAITING} active={typing} />

        <div className="rise" style={{ '--d': '3.4s' } as CSSProperties}>
          <Countdown time={time} progress={progress} />
        </div>
      </div>

      <div className="rise gate-envelope" style={{ '--d': '4s' } as CSSProperties}>
        <Envelope
          stage={stage}
          onOpen={openEnvelope}
          greeting={LETTER.greeting}
          shake={shake}
          hint={nudge ? 'not yet ♡ soon' : locked ? 'opens on your birthday' : 'tap to open'}
        />
      </div>

      <LetterReader open={stage === 'reading'} onClose={closeLetter} onContinue={onBegin} />
    </main>
  )
}
