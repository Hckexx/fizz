import { useEffect, useRef } from 'react'

const PALETTE = ['#e8a4b5', '#c4607a', '#f4c3cf', '#ffd9a0', '#fff3ee', '#ff8fab']

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  color: string
  size: number
  kind: 'spark' | 'confetti'
  rot: number
  vr: number
}
interface Rocket {
  x: number
  y: number
  vy: number
  targetY: number
  heart: boolean
}

/** Fireworks (every 4th one bursts into a heart) + falling confetti on a full-screen canvas. */
export default function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null) // fireworks (with glowing trails)
  const ref2 = useRef<HTMLCanvasElement>(null) // confetti (crisp, no trails)

  useEffect(() => {
    const canvas = ref.current
    const canvas2 = ref2.current
    if (!canvas || !canvas2) return
    const ctx = canvas.getContext('2d')
    const ctx2 = canvas2.getContext('2d')
    if (!ctx || !ctx2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = window.innerWidth
    let h = window.innerHeight
    const setup = () => {
      w = window.innerWidth
      h = window.innerHeight
      for (const [c, x] of [[canvas, ctx], [canvas2, ctx2]] as const) {
        c.width = w * dpr
        c.height = h * dpr
        c.style.width = w + 'px'
        c.style.height = h + 'px'
        x.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
    }
    setup()

    const sparks: Spark[] = []
    const rockets: Rocket[] = []
    const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)]
    let count = 0
    let raf = 0
    let lastLaunch = 0
    let lastConfetti = 0
    const t0 = performance.now()

    const confetti = (n: number, fromTop: boolean) => {
      for (let i = 0; i < n; i++) {
        sparks.push({
          x: Math.random() * w,
          y: fromTop ? -10 - Math.random() * 60 : h * 0.4 + Math.random() * 40,
          vx: (Math.random() - 0.5) * (fromTop ? 1.2 : 7),
          vy: fromTop ? 1 + Math.random() * 1.6 : -4 - Math.random() * 7,
          life: 0,
          max: 260 + Math.random() * 160,
          color: pick(),
          size: 5 + Math.random() * 5,
          kind: 'confetti',
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
        })
      }
    }

    const explode = (r: Rocket) => {
      count++
      const n = r.heart ? 90 : 70
      for (let i = 0; i < n; i++) {
        let vx: number
        let vy: number
        if (r.heart) {
          const t = (i / n) * Math.PI * 2
          vx = (16 * Math.sin(t) ** 3) * 0.2
          vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.2
        } else {
          const a = Math.random() * Math.PI * 2
          const s = 1.5 + Math.random() * 3.6
          vx = Math.cos(a) * s
          vy = Math.sin(a) * s
        }
        sparks.push({
          x: r.x,
          y: r.y,
          vx,
          vy,
          life: 0,
          max: 70 + Math.random() * 30,
          color: r.heart ? '#ff8fab' : pick(),
          size: 1.6 + Math.random() * 1.4,
          kind: 'spark',
          rot: 0,
          vr: 0,
        })
      }
    }

    const launch = () => {
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h,
        vy: -(h * 0.014 + Math.random() * 2),
        targetY: h * (0.16 + Math.random() * 0.26),
        heart: (count + 1) % 4 === 0,
      })
    }

    // opening confetti burst
    confetti(70, false)
    launch()

    const frame = (now: number) => {
      // fade the previous frame (gives the sparks trails) without painting a background
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx2.clearRect(0, 0, w, h)

      if (now - lastLaunch > 1100 + Math.random() * 500) {
        lastLaunch = now
        launch()
      }
      // gentle confetti rain for the first 20s, then it thins out
      if (now - lastConfetti > (now - t0 < 20000 ? 260 : 900)) {
        lastConfetti = now
        confetti(3, true)
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.y += r.vy
        r.vy *= 0.985
        ctx.fillStyle = 'rgba(255, 230, 200, 0.9)'
        ctx.fillRect(r.x - 1, r.y, 2, 8)
        if (r.y <= r.targetY || Math.abs(r.vy) < 1.4) {
          explode(r)
          rockets.splice(i, 1)
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life++
        s.x += s.vx
        s.y += s.vy
        if (s.kind === 'spark') {
          s.vx *= 0.975
          s.vy = s.vy * 0.975 + 0.045
          ctx.globalAlpha = Math.max(0, 1 - s.life / s.max)
          ctx.fillStyle = s.color
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
          ctx.fill()
        } else {
          s.vy = Math.min(s.vy + 0.02, 2.6)
          s.vx *= 0.995
          s.rot += s.vr
          ctx2.globalAlpha = Math.max(0, 1 - s.life / s.max) * 0.95
          ctx2.save()
          ctx2.translate(s.x, s.y)
          ctx2.rotate(s.rot)
          ctx2.fillStyle = s.color
          ctx2.fillRect(-s.size / 2, -s.size / 4, s.size, s.size / 2)
          ctx2.restore()
        }
        if (s.life >= s.max || s.y > h + 20) sparks.splice(i, 1)
      }
      ctx.globalAlpha = 1
      ctx2.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    window.addEventListener('resize', setup)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', setup)
    }
  }, [])

  return (
    <>
      <canvas ref={ref2} className="fixed inset-0 pointer-events-none z-[6]" />
      <canvas ref={ref} className="fixed inset-0 pointer-events-none z-[6]" />
    </>
  )
}
