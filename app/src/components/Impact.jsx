import { useState } from 'react'

const BULLET_HOLE_SRC = `${import.meta.env.BASE_URL}bullet-hole.png`

export default function Impact({ x, y, size, holdMs, fadeMs }) {
  const [look] = useState(() => ({
    rotation: Math.random() * 360,
    flip: Math.random() < 0.5 ? -1 : 1,
  }))

  return (
    <img
      className="impact"
      src={BULLET_HOLE_SRC}
      alt=""
      draggable="false"
      style={{
        left: x,
        top: y,
        width: size,
        transform: `translate(-50%, -50%) rotate(${look.rotation}deg) scaleX(${look.flip})`,
        '--hold': `${holdMs}ms`,
        '--fade': `${fadeMs}ms`,
      }}
    />
  )
}
