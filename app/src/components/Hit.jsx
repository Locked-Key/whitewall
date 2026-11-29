import { memo } from 'react'
import Impact from './Impact'

function Hit({
  id,
  char,
  x,
  y,
  angle,
  fontFamily,
  impactSize,
  holdMs,
  fadeMs,
  onDone,
}) {
  return (
    <>
      <Impact
        x={x}
        y={y}
        size={impactSize}
        holdMs={holdMs}
        fadeMs={fadeMs}
      />
      <span
        className="hit"
        style={{
          left: x,
          top: y,
          fontFamily,
          transform: `translate(-50%, -50%) rotate(${angle}deg)`,
          '--hold': `${holdMs}ms`,
          '--fade': `${fadeMs}ms`,
        }}
        onAnimationEnd={() => onDone(id)}
      >
        {char}
      </span>
    </>
  )
}

export default memo(Hit)
