import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { SCRATCH_CARDS, SCRATCH_SUB, SCRATCH_TITLE } from '../content2'
import './Scenes.css'
import './Scratch.css'

const BRUSH = 24
const CLEAR_TO_REVEAL = 0.45

function ScratchCard({ hint, reveal, index, onDone }: { hint: string; reveal: string; index: number; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const moves = useRef(0)
  const finished = useRef(false)
  const [done, setDone] = useState(false)

  // paint the silver coating
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = c.clientWidth
    const h = c.clientHeight
    c.width = w * dpr
    c.height = h * dpr
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#b9b2b8')
    g.addColorStop(0.35, '#ece7ea')
    g.addColorStop(0.65, '#bdb6bc')
    g.addColorStop(1, '#e3dde1')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '90,70,80'},${Math.random() * 0.18})`
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5)
    }
    ctx.fillStyle = 'rgba(95,60,72,0.75)'
    ctx.font = "italic 400 22px 'Cormorant Garamond', serif"
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(hint, w / 2, h / 2 - 8)
    ctx.font = "300 9px 'Inter', sans-serif"
    ctx.fillStyle = 'rgba(95,60,72,0.55)'
    ctx.fillText('S C R A T C H', w / 2, h / 2 + 16)
  }, [hint])

  const pos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const clearedFraction = () => {
    const c = canvasRef.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return 0
    const { width, height } = c
    const data = ctx.getImageData(0, 0, width, height).data
    let clear = 0
    let total = 0
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++
      if (data[i] < 128) clear++
    }
    return clear / total
  }

  const finish = () => {
    if (finished.current) return
    finished.current = true
    setDone(true)
    if ('vibrate' in navigator) navigator.vibrate?.([15, 40, 15])
    onDone()
  }

  const scratch = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx || finished.current) return
    const p = pos(e)
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = BRUSH * 2
    ctx.beginPath()
    ctx.moveTo(last.current?.x ?? p.x, last.current?.y ?? p.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    ctx.restore()
    last.current = p
    moves.current++
    if (moves.current % 8 === 0 && clearedFraction() > CLEAR_TO_REVEAL) finish()
  }

  return (
    <div className="sc-card" data-done={done} style={{ '--i': index } as CSSProperties}>
      <div className="sc-under">
        <span className="sc-under-hint">{hint}</span>
        <p>{reveal}</p>
      </div>
      <canvas
        ref={canvasRef}
        className="sc-canvas"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          last.current = null
          scratch(e)
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType === 'touch') scratch(e)
        }}
        onPointerUp={() => {
          last.current = null
          if (!finished.current && clearedFraction() > CLEAR_TO_REVEAL) finish()
        }}
        onPointerCancel={() => {
          last.current = null
        }}
      />
    </div>
  )
}

/** Silver scratch-off cards that reveal plans for the year ahead. */
export default function Scratch({ onNext }: { onNext: () => void }) {
  const [count, setCount] = useState(0)
  const total = SCRATCH_CARDS.length
  const all = count >= total

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="sc">
      <header className="sc-head">
        <h2 className="sc-title">{SCRATCH_TITLE}</h2>
        <p className="sc-sub">{SCRATCH_SUB}</p>
      </header>

      <div className="sc-list">
        {SCRATCH_CARDS.map((c, i) => (
          <ScratchCard key={i} hint={c.hint} reveal={c.reveal} index={i} onDone={() => setCount((n) => n + 1)} />
        ))}
      </div>

      <p className="sc-count">{count} / {total} revealed</p>
      <button type="button" className="story-next sc-next" data-ready={all} onClick={onNext}>
        continue <span aria-hidden="true">→</span>
      </button>
    </main>
  )
}
