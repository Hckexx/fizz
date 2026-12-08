/**
 * Listens to the microphone and reports how long (ms) the person has been blowing into it.
 * Returns null if the mic isn't available or permission is denied (the caller falls back to tapping).
 * Blowing = loud, sustained noise, well above the room's normal level.
 */
export interface BlowDetector {
  stop: () => void
}

export async function startBlowDetection(onBlow: (totalBlowMs: number) => void): Promise<BlowDetector | null> {
  if (!navigator.mediaDevices?.getUserMedia) return null

  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      // raw signal: noise suppression would erase the very thing we want to hear
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    })
  } catch {
    return null
  }

  const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new AudioCtx()
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {})

  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  ctx.createMediaStreamSource(stream).connect(analyser)
  const buf = new Float32Array(analyser.fftSize)

  let raf = 0
  let last = performance.now()
  const start = last
  let ambient = 0
  let ambientN = 0
  let blowMs = 0

  const tick = () => {
    const now = performance.now()
    const dt = now - last
    last = now

    analyser.getFloatTimeDomainData(buf)
    let sum = 0
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
    const rms = Math.sqrt(sum / buf.length)

    if (now - start < 600) {
      // first 0.6s: learn how loud the room is
      ambient += rms
      ambientN++
    } else {
      const room = ambientN ? ambient / ambientN : 0
      const threshold = Math.max(0.08, room * 4)
      if (rms > threshold) blowMs += dt
      else blowMs = Math.max(0, blowMs - dt * 0.6) // a pause "cools down" slowly
      onBlow(blowMs)
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)

  return {
    stop: () => {
      cancelAnimationFrame(raf)
      stream.getTracks().forEach((t) => t.stop())
      ctx.close().catch(() => {})
    },
  }
}
