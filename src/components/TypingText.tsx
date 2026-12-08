import { useEffect, useState } from 'react'

interface Props {
  text: string
  active: boolean
  speed?: number
}

export default function TypingText({ text, active, speed = 45 }: Props) {
  const [shown, setShown] = useState('')

  useEffect(() => {
    if (!active) return
    let i = 0
    const id = setInterval(() => {
      i++
      setShown(text.slice(0, i))
      if (i >= text.length) clearInterval(id)
    }, speed)
    return () => clearInterval(id)
  }, [active, text, speed])

  return (
    <p className="typing" aria-label={text}>
      {shown}
      {active && shown.length < text.length && <span className="typing-caret" />}
      {/* keeps height stable before typing starts */}
      {shown.length === 0 && <span className="invisible">.</span>}
    </p>
  )
}
