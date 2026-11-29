import { memo } from 'react'
import Impact from './Impact'
import { BULLET_FADE_MS, BULLET_HOLD_MS } from '../config'

function Hit({ id, char, x, y, onDone }) {
  return (
    <>
      <Impact x={x} y={y} />
      <span
        className="hit"
        style={{
          left: x,
          top: y,
          '--hold': `${BULLET_HOLD_MS}ms`,
          '--fade': `${BULLET_FADE_MS}ms`,
        }}
        onAnimationEnd={() => onDone(id)}
      >
        {char}
      </span>
    </>
  )
}

export default memo(Hit)
