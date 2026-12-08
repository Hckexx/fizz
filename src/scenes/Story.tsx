import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { MOMENTS, STORY_OUTRO, STORY_SUBTITLE, STORY_TITLE, photoUrl } from '../content'
import type { Moment } from '../content'
import { useInView } from '../hooks/useInView'
import { resolveAsset } from '../lib/assets'
import './Scenes.css'

// small, hand-placed tilts so the polaroids feel scattered, not gridded
const TILTS = [-4, 3, -2.5, 4.5, -3.5, 2]

function MomentCard({ moment, index }: { moment: Moment; index: number }) {
  const [ref, seen] = useInView<HTMLElement>(0.35)
  const tilt = TILTS[index % TILTS.length]
  const videoRef = useRef<HTMLVideoElement>(null)

  // changing the autoPlay attribute after mount does nothing, so start the clip ourselves
  useEffect(() => {
    if (seen) videoRef.current?.play().catch(() => {})
  }, [seen])

  return (
    <figure
      ref={ref}
      className="moment"
      data-seen={seen}
      data-side={index % 2 === 0 ? 'left' : 'right'}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
    >
      <div className="polaroid">
        <div className="polaroid-photo">
          {moment.video ? (
            <video
              ref={videoRef}
              src={resolveAsset(photoUrl(moment.video))}
              poster={resolveAsset(photoUrl(moment.photo))}
              muted
              loop
              playsInline
              preload="auto"
            />
          ) : (
            <img src={resolveAsset(photoUrl(moment.photo))} alt={moment.title} />
          )}
        </div>
        <span className="polaroid-date">{moment.date}</span>
      </div>
      <figcaption className="moment-text">
        <span className="moment-num">{String(index + 1).padStart(2, '0')}</span>
        <h3>{moment.title}</h3>
        <p>{moment.caption}</p>
      </figcaption>
    </figure>
  )
}

/** Chapter 2: a scroll-driven timeline of photos that "develop" as they appear. */
export default function Story({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="story">
      <header className="story-head">
        <h2 className="story-title">{STORY_TITLE}</h2>
        <p className="story-sub">{STORY_SUBTITLE}</p>
        <span className="story-line" />
      </header>

      <div className="story-list">
        {MOMENTS.map((m, i) => (
          <MomentCard key={i} moment={m} index={i} />
        ))}
      </div>

      <footer className="story-foot">
        <p className="story-outro">{STORY_OUTRO}</p>
        <button type="button" className="story-next" onClick={onNext}>
          continue <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="scene-btn" onClick={onBack}>
          ← back to the letter
        </button>
      </footer>
    </main>
  )
}
