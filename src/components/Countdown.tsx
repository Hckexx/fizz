import type { Remaining } from '../hooks/useCountdown'

function TimeUnit({ value, label, padded }: { value: number; label: string; padded?: boolean }) {
  return (
    <div className="time-unit">
      <span className="time-num">{padded ? String(value).padStart(2, '0') : value}</span>
      <span className="time-label">{label}</span>
    </div>
  )
}

function Dot() {
  return <span className="time-dot">·</span>
}

export default function Countdown({ time, progress }: { time: Remaining; progress: number }) {
  return (
    <div className="countdown">
      <div className="countdown-row">
        <TimeUnit value={time.days} label="Days" />
        <Dot />
        <TimeUnit value={time.hours} label="Hours" padded />
        <Dot />
        <TimeUnit value={time.minutes} label="Min" padded />
        <Dot />
        <TimeUnit value={time.seconds} label="Sec" padded />
      </div>

      <div className="progress">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="progress-text">
          <span>{time.days} days left</span>
          <span className="opacity-40">·</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
      </div>
    </div>
  )
}
