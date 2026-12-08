import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Atmosphere from '../components/Atmosphere'
import { LOCK_TITLE, PASSWORD_HINT } from '../config'
import { tryRemembered, unlock, vaultStatus } from '../lib/vault'
import './Lock.css'
import './Opening.css'

/** Asks for the password (only if the build was locked with `npm run encrypt`). Otherwise passes straight through. */
export default function Lock({ onDone }: { onDone: () => void }) {
  const [ask, setAsk] = useState(false)
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState(0)
  const [shake, setShake] = useState(false)
  const shakeTimer = useRef<number>(0)
  const [leaving, setLeaving] = useState(false)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => () => window.clearTimeout(shakeTimer.current), [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      const status = await vaultStatus()
      if (!alive) return
      if (status === 'none' || status === 'open' || (await tryRemembered())) {
        if (alive) done.current()
        return
      }
      if (alive) setAsk(true)
    })()
    return () => {
      alive = false
    }
  }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !value.trim()) return
    setBusy(true)
    const ok = await unlock(value)
    if (ok) {
      setLeaving(true)
      window.setTimeout(() => done.current(), 900)
    } else {
      setBusy(false)
      setWrong((n) => n + 1)
      setShake(true)
      window.clearTimeout(shakeTimer.current)
      shakeTimer.current = window.setTimeout(() => setShake(false), 600)
      if ('vibrate' in navigator) navigator.vibrate?.([20, 60, 20])
    }
  }

  if (!ask) return <main className="lock" />

  return (
    <main className="lock" data-leaving={leaving}>
      <Atmosphere burst={leaving ? 1 : 0} />
      <svg viewBox="0 0 24 24" className="lock-icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 018 0v3" />
        <path d="M12 15v2" />
      </svg>

      <h1 className="lock-title">{LOCK_TITLE}</h1>
      <p className="lock-hint">{PASSWORD_HINT}</p>

      <form className="lock-form" onSubmit={submit} data-shake={shake}>
        <input
          className="lock-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="the secret word"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label="Password"
          aria-invalid={wrong > 0}
        />
        <button className="lock-btn" type="submit" disabled={busy}>
          {busy ? '…' : 'open'}
        </button>
      </form>
      <p className="lock-error" aria-live="polite">
        {wrong > 0 && !busy ? 'that is not it… try again ♡' : '\u00a0'}
      </p>
    </main>
  )
}
