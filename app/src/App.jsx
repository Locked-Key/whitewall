import { useCallback, useEffect, useRef, useState } from 'react'
import Gun from './components/Gun'
import Hit from './components/Hit'
import { useImpactParticles } from './hooks/useImpactParticles'
import { useScreenShake } from './hooks/useScreenShake'
import { useTypingFire } from './hooks/useTypingFire'
import './App.css'

const CHAR_SPACING = 56
const EDGE_MARGIN = 80
const LINE_HEIGHT = 72
const WALL_BOTTOM_RATIO = 0.7

function randomTarget() {
  const width = window.innerWidth
  const bottom = window.innerHeight * WALL_BOTTOM_RATIO
  return {
    x: EDGE_MARGIN + Math.random() * (width - EDGE_MARGIN * 2),
    y: EDGE_MARGIN + Math.random() * (bottom - EDGE_MARGIN),
  }
}

function nextLineY(y) {
  const bottom = window.innerHeight * WALL_BOTTOM_RATIO
  return y + LINE_HEIGHT > bottom ? EDGE_MARGIN : y + LINE_HEIGHT
}

function getGunAngle(target) {
  const pivotX = window.innerWidth / 2
  const pivotY = window.innerHeight
  return (Math.atan2(target.x - pivotX, pivotY - target.y) * 180) / Math.PI
}

export default function App() {
  const [target, setTarget] = useState(() => ({
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }))
  const [hits, setHits] = useState([])
  const targetRef = useRef(target)
  const runRef = useRef(null)
  const idRef = useRef(0)
  const frameRef = useRef(null)
  const { elementRef: wallRef, shake } = useScreenShake()
  const { canvasRef: effectRef, emitImpact } = useImpactParticles()

  const removeHit = useCallback((id) => {
    setHits((prev) => prev.filter((hit) => hit.id !== id))
  }, [])

  const moveTarget = (pos) => {
    targetRef.current = pos
    runRef.current = null
    setTarget(pos)
  }

  const fire = (char) => {
    const pos = runRef.current ?? targetRef.current
    const id = idRef.current++
    setHits((prev) => [...prev, { id, char, x: pos.x, y: pos.y }])
    shake()
    emitImpact(pos.x, pos.y)

    const next = { x: pos.x + CHAR_SPACING, y: pos.y }
    const maxX = window.innerWidth - EDGE_MARGIN
    runRef.current =
      next.x > maxX ? { x: EDGE_MARGIN, y: nextLineY(pos.y) } : next
  }

  const { inputRef, handleInput, handleCompositionEnd } = useTypingFire(fire)
  const [draft, setDraft] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e) => {
      targetRef.current = { x: e.clientX, y: e.clientY }
      runRef.current = null
      if (document.activeElement !== inputRef.current) {
        inputRef.current?.focus()
      }
      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null
          setTarget(targetRef.current)
        })
      }
    }
    const focusInput = () => inputRef.current?.focus()

    focusInput()
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('pointerdown', focusInput)
    window.addEventListener('focus', focusInput)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('pointerdown', focusInput)
      window.removeEventListener('focus', focusInput)
      cancelAnimationFrame(frameRef.current)
    }
  }, [inputRef])

  const onInput = (e) => {
    setDraft(e.target.value)
    handleInput(e)
  }

  const onCompositionEnd = (e) => {
    setDraft(e.target.value)
    handleCompositionEnd(e)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      moveTarget(randomTarget())
    }
  }

  return (
    <main className="wall" ref={wallRef}>
      {hits.map((hit) => (
        <Hit
          key={hit.id}
          id={hit.id}
          char={hit.char}
          x={hit.x}
          y={hit.y}
          onDone={removeHit}
        />
      ))}

      <canvas ref={effectRef} className="effect-canvas" />

      <div className="target-box" style={{ left: target.x, top: target.y }} />

      <Gun angle={getGunAngle(target)} />

      <div className="debug-panel">
        <div>입력: {draft || '(없음)'}</div>
        <div>입력창 포커스: {isFocused ? '예' : '아니오'}</div>
        <div>
          목표: {Math.round(target.x)}, {Math.round(target.y)}
        </div>
      </div>

      <input
        ref={inputRef}
        className="typing-input"
        onInput={onInput}
        onCompositionEnd={onCompositionEnd}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label="입력"
      />
    </main>
  )
}
