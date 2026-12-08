import { useEffect, useRef, useState } from 'react'
import { VOICE_CAPTION, VOICE_FILE, VOICE_SUB, VOICE_TITLE, voiceUrl } from '../content2'
import { resolveAsset } from '../lib/assets'
import { setMusicVolume } from '../lib/music'
import './Scenes.css'
import './Voice.css'

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Your voice or video message. The background song fades away while it plays. */
export default function Voice({ onNext }: { onNext: () => void }) {
  const file = VOICE_FILE ?? ''
  const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(file)
  const src = resolveAsset(voiceUrl(file))
  const media = useRef<HTMLMediaElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => {
      media.current?.pause()
      setMusicVolume(0.45, 800)
    }
  }, [])

  // a missing/broken file must never trap her on this page: skip it (but tell you while developing)
  useEffect(() => {
    if (!failed) return
    if (import.meta.env.DEV) return
    const t = window.setTimeout(onNext, 300)
    return () => window.clearTimeout(t)
  }, [failed, onNext])

  const toggle = () => {
    const m = media.current
    if (!m) return
    if (m.paused) {
      if (m.ended) m.currentTime = 0
      m.play().catch(() => setFailed(true))
    } else {
      m.pause()
    }
  }

  const handlers = {
    onPlay: () => {
      setPlaying(true)
      setEnded(false)
      setMusicVolume(0.04, 700)
    },
    onPause: () => {
      setPlaying(false)
      setMusicVolume(0.45, 1500)
    },
    onEnded: () => {
      setPlaying(false)
      setEnded(true)
      setMusicVolume(0.45, 1500)
    },
    onTimeUpdate: () => {
      const m = media.current
      if (m && m.duration) setProgress(m.currentTime / m.duration)
    },
    onLoadedMetadata: () => setDuration(media.current?.duration ?? 0),
    onError: () => setFailed(true),
  }

  return (
    <main className="vc">
      <header className="vc-head">
        <h2 className="vc-title">{VOICE_TITLE}</h2>
        <p className="vc-sub">{failed && import.meta.env.DEV ? `file not found: public/voice/${file}` : VOICE_SUB}</p>
      </header>

      {isVideo ? (
        <div className="vc-frame" data-playing={playing} onClick={toggle}>
          <video
            ref={(el) => {
              media.current = el
            }}
            src={src}
            playsInline
            preload="auto"
            {...handlers}
          />
          <button type="button" className="vc-play" aria-label={playing ? 'Pause' : 'Play'} data-playing={playing}>
            {playing ? <span className="vc-pause" /> : <span className="vc-tri" />}
          </button>
        </div>
      ) : (
        <>
          <audio
            ref={(el) => {
              media.current = el
            }}
            src={src}
            preload="auto"
            {...handlers}
          />
          <button type="button" className="vc-record" data-playing={playing} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            <span className="vc-disc">
              <span className="vc-label">♥</span>
            </span>
            <span className="vc-arm" />
          </button>
          <button type="button" className="vc-toggle" onClick={toggle}>
            {playing ? 'pause' : ended ? 'play again' : 'play'}
          </button>
        </>
      )}

      <div className="vc-bar" aria-hidden="true">
        <div className="vc-bar-fill" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="vc-time">
        {fmtTime(progress * duration)} / {fmtTime(duration)}
      </p>
      <p className="vc-caption">{VOICE_CAPTION}</p>

      <button type="button" className="story-next vc-next" data-ready={ended} onClick={onNext}>
        continue <span aria-hidden="true">→</span>
      </button>
    </main>
  )
}
