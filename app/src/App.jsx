import { useEffect, useRef, useState } from 'react'
import Gun from './components/Gun'
import { useTypingFire } from './hooks/useTypingFire'
import './App.css'

const CHAR_SPACING = 56
const EDGE_MARGIN = 80

function randomTarget() {
  const width = window.innerWidth
  const height = window.innerHeight
  return {
    x: EDGE_MARGIN + Math.random() * (width - EDGE_MARGIN * 2),
    y: EDGE_MARGIN + Math.random() * (height * 0.7 - EDGE_MARGIN),
  }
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

  const moveTarget = (pos) => {
    targetRef.current = pos
    runRef.current = null
    setTarget(pos)
  }

  const fire = (char) => {
    const pos = runRef.current ?? targetRef.current
    const id = idRef.current++
    setHits((prev) => [...prev, { id, char, x: pos.x, y: pos.y }])
    runRef.current = { x: pos.x + CHAR_SPACING, y: pos.y }
  }

  const { inputRef, handleInput, handleCompositionEnd } = useTypingFire(fire)
  const [draft, setDraft] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e) => {
      moveTarget({ x: e.clientX, y: e.clientY })
      inputRef.current?.focus()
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
    <main className="wall">
      {hits.map((hit) => (
        <span key={hit.id} className="hit" style={{ left: hit.x, top: hit.y }}>
          {hit.char}
        </span>
      ))}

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
