import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { LETTER_FULL, LETTER_NEXT } from '../content'
import { setMusicVolume } from '../lib/music'
import './Letter.css'

/** Time (ms) before the next letter appears. Pauses at punctuation, like a real pen. */
function delayAfter(ch: string) {
  if (ch === '.' || ch === '!' || ch === '?') return 380
  if (ch === ',' || ch === ';') return 170
  if (ch === '\n') return 450
  return 36
}

/** Chapter 4: the letter writes itself. Tap the page to finish it instantly. */
export default function Letter({ onNext }: { onNext: () => void }) {
  const reduceMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  // greeting + paragraphs + sign-off + name, flattened into one text stream
  const blocks = useMemo(
    () => [LETTER_FULL.greeting, ...LETTER_FULL.paragraphs, LETTER_FULL.signoff, LETTER_FULL.name],
    [],
  )
  // where each block starts in the stream (each block is followed by one "newline" step)
  const offsets = useMemo(() => {
    let o = 0
    return blocks.map((b) => {
      const start = o
      o += b.length + 1
      return start
    })
  }, [blocks])
  const total = offsets[offsets.length - 1] + blocks[blocks.length - 1].length + 1

  const [count, setCount] = useState(reduceMotion ? total : 0)
  const [started, setStarted] = useState(false)
  const caretRef = useRef<HTMLSpanElement>(null)

  const done = count >= total
  const activeIdx = done ? -1 : offsets.findIndex((start, i) => count <= start + blocks[i].length)

  // reveal the page after a beat
  useEffect(() => {
    window.scrollTo(0, 0)
    setMusicVolume(0.45, 2500) // song sits softly under the letter
    const t = window.setTimeout(() => setStarted(true), 1800)
    return () => window.clearTimeout(t)
  }, [])

  // the pen: one letter at a time
  useEffect(() => {
    if (!started || activeIdx < 0) return
    const local = count - offsets[activeIdx]
    const ch = local < blocks[activeIdx].length ? blocks[activeIdx][local] : '\n'
    const t = window.setTimeout(() => setCount((c) => c + 1), delayAfter(ch))
    return () => window.clearTimeout(t)
  }, [started, activeIdx, count, blocks, offsets])

  // keep the line being written in view (only when a new line starts, to avoid jitter)
  useEffect(() => {
    if (!started || activeIdx < 0) return
    caretRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [activeIdx, started])

  const finish = () => setCount(total)

  return (
    <main className="letter" data-started={started}>
      <div className="letter-stack">
        <div className="letter-seal">F</div>

        <div className="letter-paper" onClick={() => !done && finish()}>
          <div className="letter-texture" />
          <div className="letter-body">
            {blocks.map((text, i) => {
              const shown = Math.max(0, Math.min(text.length, count - offsets[i]))
              const kind =
                i === 0 ? 'greeting' : i === blocks.length - 2 ? 'signoff' : i === blocks.length - 1 ? 'name' : 'para'
              return (
                <p key={i} className={`letter-p letter-${kind}`}>
                  <span>{text.slice(0, shown)}</span>
                  {i === activeIdx && started && <span ref={caretRef} className="letter-pen" aria-hidden="true" />}
                  {/* not-yet-written text still takes up space, so the page never jumps */}
                  <span className="letter-ghost" aria-hidden="true">
                    {text.slice(shown)}
                  </span>
                </p>
              )
            })}

            <p className="letter-hint" data-show={started && !done}>
              tap the page to read faster
            </p>
          </div>
        </div>

        <button
          type="button"
          className="letter-next"
          data-show={done}
          onClick={onNext}
          tabIndex={done ? 0 : -1}
          style={{ '--d': '0.8s' } as CSSProperties}
        >
          {LETTER_NEXT} <span aria-hidden="true">→</span>
        </button>
      </div>
    </main>
  )
}
