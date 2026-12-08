import './Envelope.css'

export type EnvelopeStage = 'closed' | 'open' | 'reading'

interface Props {
  stage: EnvelopeStage
  onOpen: () => void
  greeting: string
  hint?: string
  shake?: boolean
}

/**
 * Pure-CSS envelope. The whole sequence is driven by `data-stage`:
 *   closed  -> idle, floating, "tap to open"
 *   open    -> seal cracks, flap flips, letter slides out
 *   reading -> envelope fades away (the full letter takes over)
 * Going back to `closed` plays the sequence in reverse.
 */
export default function Envelope({ stage, onOpen, greeting, hint = 'tap to open', shake = false }: Props) {
  return (
    <button
      type="button"
      className="env"
      data-stage={stage}
      data-shake={shake}
      onClick={onOpen}
      disabled={stage !== 'closed'}
      aria-label="Open the letter"
    >
      <span className="env-glow" />
      <span className="env-float">
        <span className="env-shadow" />
        <span className="env-body">
          <span className="env-back" />

          {/* open flap + closed flap are the same element: front face = outside, back face = inside */}
          <span className="env-flap">
            <span className="env-face env-face-front" />
            <span className="env-face env-face-back" />
          </span>

          <span className="env-letter">
            <span className="env-letter-greeting">{greeting}</span>
            <span className="env-letter-line" style={{ width: '92%' }} />
            <span className="env-letter-line" style={{ width: '78%' }} />
            <span className="env-letter-line" style={{ width: '86%' }} />
            <span className="env-letter-line" style={{ width: '54%' }} />
          </span>

          <svg
            className="env-pocket"
            viewBox="0 0 300 200"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points="0,0 152,112 0,200" fill="#d28fa3" />
            <polygon points="300,0 148,112 300,200" fill="#cc889c" />
            <polygon points="0,200 150,104 300,200" fill="#dba2b2" />
            <polyline
              points="0,200 150,104 300,200"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="0.8"
            />
          </svg>

          <span className="env-seal" aria-hidden="true">
            <span className="env-seal-half env-seal-l">F</span>
            <span className="env-seal-half env-seal-r">F</span>
          </span>
        </span>
      </span>
      <span className="env-hint">{hint}</span>
    </button>
  )
}
