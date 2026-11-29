import { useState } from 'react'
import { BULLET_FADE_MS, BULLET_HOLD_MS } from '../config'

const CRACK_COUNT = 7

function createCracks() {
  return Array.from({ length: CRACK_COUNT }, (_, i) => {
    const angle = ((Math.PI * 2) / CRACK_COUNT) * i + (Math.random() - 0.5) * 0.6
    const length = 40 + Math.random() * 50
    const bend = (Math.random() - 0.5) * 14
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const mid = [cos * length * 0.5 - sin * bend, sin * length * 0.5 + cos * bend]
    const end = [cos * length, sin * length]
    return `M0 0 L${mid[0]} ${mid[1]} L${end[0]} ${end[1]}`
  })
}

export default function Impact({ x, y }) {
  const [cracks] = useState(createCracks)

  return (
    <svg
      className="impact"
      viewBox="-120 -120 240 240"
      style={{
        left: x,
        top: y,
        '--hold': `${BULLET_HOLD_MS}ms`,
        '--fade': `${BULLET_FADE_MS}ms`,
      }}
    >
      {cracks.map((d, i) => (
        <path key={i} d={d} />
      ))}
      <circle r="9" />
    </svg>
  )
}
