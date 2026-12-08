import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { CSSProperties } from 'react'
import { LETTER } from '../config'
import './LetterReader.css'

interface Props {
  open: boolean
  onClose: () => void
  onContinue: () => void
}

export default function LetterReader({ open, onClose, onContinue }: Props) {
  // Esc closes
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Lock page scroll while open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const lines = LETTER.paragraphs.length + 2 // greeting + paragraphs + signoff

  // Portal to <body> so the dialog sits above the cinematic bars, not inside the gate's stacking layer
  return createPortal(
    <div
      className="reader"
      data-open={open}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-label="Your letter"
    >
      <button type="button" className="reader-close" onClick={onClose} aria-label="Close letter" tabIndex={open ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <div className="reader-stack" onClick={(e) => e.stopPropagation()}>
        <div className="reader-seal">F</div>

        <div className="reader-paper">
          <div className="reader-texture" />
          <div className="reader-content">
            <p className="reader-line reader-greeting" style={{ '--i': 0 } as CSSProperties}>
              {LETTER.greeting}
            </p>
            {LETTER.paragraphs.map((text, i) => (
              <p key={i} className="reader-line" style={{ '--i': i + 1 } as CSSProperties}>
                {text}
              </p>
            ))}
            <p className="reader-line reader-signoff" style={{ '--i': lines - 1 } as CSSProperties}>
              {LETTER.signoff}
            </p>

            <div className="reader-rule" />
            <p className="reader-sealed">{LETTER.seal}</p>

            <button
              type="button"
              className="reader-continue reader-line"
              style={{ '--i': lines + 1 } as CSSProperties}
              onClick={onContinue}
              tabIndex={open ? 0 : -1}
            >
              begin our story <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
