import { useEffect, useRef } from 'react'

const PINKS = ['255,143,171', '232,164,181', '244,195,207', '196,96,122', '255,217,160']

interface Heart {
  x: number
  y: number
  s: number
  vx: number
  vy: number
  a: number
  ph: number
  c: string
  life: number // -1 = lives forever (recycled), otherwise frames left
}
interface Star {
  x: number
  y: number
  r: number
  ph: number
  sp: number
}

/** Parametric heart, unit-sized, centred on (0,0). */
function heartPath() {
  const p = new Path2D()
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 2
    const x = 16 * Math.sin(t) ** 3
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    if (i === 0) p.moveTo(x / 17, y / 17)
    else p.lineTo(x / 17, y / 17)
  }
  p.closePath()
  return p
}

/**
 * Living background for the opening scenes: twinkling stars, glowing hearts drifting up,
 * the odd shooting star, and a burst of hearts whenever `burst` changes to a non-zero value.
 * Sits behind the scene's content (z-index -1 inside the scene's stacking context).
 */
export default function Atmosphere({ burst = 0, hearts = 16 }: { burst?: number; hearts?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const burstRef = useRef<(() => void) | null>(null)
  const seen = useRef(0)

  useEffect(() => {
    const prev = seen.current
    seen.current = burst
    if (burst > 0 && burst !== prev) burstRef.current?.()
  }, [burst])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = window.innerWidth
    let h = window.innerHeight
    const setup = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    setup()

    const shape = heartPath()
    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const pick = () => PINKS[Math.floor(Math.random() * PINKS.length)]
    const small = w < 600

    const makeHeart = (fromBottom: boolean): Heart => ({
      x: rand(0, w),
      y: fromBottom ? h + rand(10, 80) : rand(0, h),
      s: rand(small ? 5 : 7, small ? 15 : 22),
      vx: rand(-0.12, 0.12),
      vy: -rand(0.18, 0.55),
      a: rand(0.14, 0.5),
      ph: rand(0, Math.PI * 2),
      c: pick(),
      life: -1,
    })
    const list: Heart[] = Array.from({ length: hearts }, () => makeHeart(false))
    const stars: Star[] = Array.from({ length: small ? 55 : 90 }, () => ({
      x: rand(0, w),
      y: rand(0, h),
      r: rand(0.4, 1.5),
      ph: rand(0, Math.PI * 2),
      sp: rand(0.6, 2.2),
    }))
    let shooter: { x: number; y: number; vx: number; vy: number; life: number } | null = null
    let nextShooter = performance.now() + 2500

    burstRef.current = () => {
      const cx = w / 2
      const cy = h * 0.5
      for (let i = 0; i < 46; i++) {
        const ang = rand(0, Math.PI * 2)
        const sp = rand(1.5, 6.5)
        list.push({
          x: cx,
          y: cy,
          s: rand(6, 20),
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 1.2,
          a: rand(0.5, 0.95),
          ph: rand(0, 6),
          c: pick(),
          life: 150 + Math.floor(rand(0, 80)),
        })
      }
    }

    let raf = 0
    let t = 0
    const frame = (now: number) => {
      t += 0.016
      ctx.clearRect(0, 0, w, h)

      // stars
      for (const s of stars) {
        const tw = reduce ? 0.6 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph))
        ctx.globalAlpha = tw * 0.8
        ctx.fillStyle = '#ffe9ee'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // shooting star
      if (!reduce) {
        if (!shooter && now > nextShooter) {
          shooter = { x: rand(w * 0.3, w), y: rand(0, h * 0.35), vx: -rand(7, 11), vy: rand(3, 5), life: 0 }
          nextShooter = now + rand(5000, 9000)
        }
        if (shooter) {
          shooter.life++
          shooter.x += shooter.vx
          shooter.y += shooter.vy
          const g = ctx.createLinearGradient(shooter.x, shooter.y, shooter.x - shooter.vx * 9, shooter.y - shooter.vy * 9)
          g.addColorStop(0, 'rgba(255,240,245,0.95)')
          g.addColorStop(1, 'rgba(255,240,245,0)')
          ctx.globalAlpha = 1
          ctx.strokeStyle = g
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(shooter.x, shooter.y)
          ctx.lineTo(shooter.x - shooter.vx * 9, shooter.y - shooter.vy * 9)
          ctx.stroke()
          if (shooter.life > 55) shooter = null
        }
      }

      // hearts
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        if (!reduce) {
          p.x += p.vx + Math.sin(t * 0.9 + p.ph) * 0.25
          p.y += p.vy
          if (p.life >= 0) {
            p.vx *= 0.968
            p.vy = p.vy * 0.968 - 0.012
            p.life--
          }
        }
        let alpha = p.a
        if (p.life >= 0) alpha *= Math.min(1, p.life / 60)
        else if (p.y < h * 0.15) alpha *= Math.max(0, p.y / (h * 0.15))
        if (p.life === 0 || (p.life < 0 && p.y < -30)) {
          if (p.life < 0) list[i] = makeHeart(true)
          else list.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.translate(p.x, p.y)
        const beat = 1 + (reduce ? 0 : 0.06 * Math.sin(t * 2 + p.ph))
        ctx.scale(p.s * beat, p.s * beat)
        ctx.rotate(Math.sin(t * 0.7 + p.ph) * 0.25)
        ctx.globalAlpha = alpha * 0.22
        ctx.fillStyle = `rgb(${p.c})`
        ctx.save()
        ctx.scale(1.9, 1.9)
        ctx.fill(shape) // soft halo
        ctx.restore()
        ctx.globalAlpha = alpha
        ctx.fill(shape)
        ctx.restore()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    window.addEventListener('resize', setup)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', setup)
      burstRef.current = null
    }
  }, [hearts])

  return <canvas ref={ref} className="atmosphere" aria-hidden="true" />
}
