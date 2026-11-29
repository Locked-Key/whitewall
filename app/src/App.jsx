import { useCallback, useEffect, useRef, useState } from 'react'
import Gun from './components/Gun'
import Hit from './components/Hit'
import SettingsPanel from './components/SettingsPanel'
import { DEFAULT_SETTINGS, FONT_OPTIONS } from './config'
import { useImpactParticles } from './hooks/useImpactParticles'
import { useScreenShake } from './hooks/useScreenShake'
import { useTypingFire } from './hooks/useTypingFire'
import './App.css'

const EDGE_MARGIN = 80
const LINE_HEIGHT = 72
const WALL_BOTTOM_RATIO = 0.9

function randomTarget() {
  const width = window.innerWidth
  const bottom = window.innerHeight * WALL_BOTTOM_RATIO
  return {
    x: EDGE_MARGIN + Math.random() * (width - EDGE_MARGIN * 2),
    y: EDGE_MARGIN + Math.random() * (bottom - EDGE_MARGIN),
  }
}

function nextPosition(pos, direction, spacing) {
  const maxX = window.innerWidth - EDGE_MARGIN
  const maxY = window.innerHeight * WALL_BOTTOM_RATIO

  if (direction === 'down') {
    const y = pos.y + spacing
    if (y <= maxY) return { x: pos.x, y }
    const x = pos.x + LINE_HEIGHT
    return { x: x > maxX ? EDGE_MARGIN : x, y: EDGE_MARGIN }
  }

  const x = pos.x + spacing
  if (x <= maxX) return { x, y: pos.y }
  const y = pos.y + LINE_HEIGHT
  return { x: EDGE_MARGIN, y: y > maxY ? EDGE_MARGIN : y }
}

const PERSPECTIVE = 600
const WALL_DEPTH = 12000
const GUN_PIVOT = { y: -100, z: 25 }

function getGunAim(target) {
  const projection = (PERSPECTIVE + WALL_DEPTH) / PERSPECTIVE
  const centerX = window.innerWidth / 2
  const centerY = window.innerHeight / 2
  const dx = (target.x - centerX) * projection
  const dy = (target.y - centerY) * projection - centerY - GUN_PIVOT.y
  const dz = -WALL_DEPTH - GUN_PIVOT.z
  return {
    yaw: (Math.atan2(dx, Math.hypot(dy, dz)) * 180) / Math.PI,
    pitch: (Math.atan2(dy, -dz) * 180) / Math.PI,
  }
}

export default function App() {
  const [target, setTarget] = useState(() => ({
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }))
  const [hits, setHits] = useState([])
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [shotCount, setShotCount] = useState(0)
  const targetRef = useRef(target)
  const runRef = useRef(null)
  const idRef = useRef(0)
  const frameRef = useRef(null)
  const pasteQueueRef = useRef([])
  const pasteTimerRef = useRef(null)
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
    const angle = settings.randomAngle
      ? (Math.random() * 2 - 1) * settings.randomAngleRange
      : settings.angle
    setHits((prev) => [...prev, { id, char, x: pos.x, y: pos.y, angle }])
    shake(settings.shakeIntensity)
    setShotCount((prev) => prev + 1)
    emitImpact(pos.x, pos.y, settings.debrisCount, settings.flameCount)

    runRef.current = nextPosition(pos, settings.direction, settings.charSpacing)
    setTarget(runRef.current)
  }

  const pumpPaste = () => {
    const char = pasteQueueRef.current.shift()
    if (char === undefined) {
      pasteTimerRef.current = null
      return
    }
    fire(char)
    pasteTimerRef.current = setTimeout(pumpPaste, settings.pasteIntervalMs)
  }

  const startPaste = (text) => {
    pasteQueueRef.current.push(...Array.from(text.replace(/[\r\n]/g, '')))
    if (pasteTimerRef.current === null) pumpPaste()
  }

  const { inputRef, handleInput, handleCompositionEnd } = useTypingFire(
    fire,
    startPaste,
  )
  const [draft, setDraft] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e) => {
      targetRef.current = { x: e.clientX, y: e.clientY }
      runRef.current = null
      if (!settingsOpen && document.activeElement !== inputRef.current) {
        inputRef.current?.focus()
      }
      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null
          setTarget(targetRef.current)
        })
      }
    }
    const focusInput = () => {
      if (!settingsOpen) inputRef.current?.focus()
    }

    if (settingsOpen) {
      inputRef.current?.blur()
    } else {
      focusInput()
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('pointerdown', focusInput)
    window.addEventListener('focus', focusInput)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('pointerdown', focusInput)
      window.removeEventListener('focus', focusInput)
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  }, [inputRef, settingsOpen])

  useEffect(() => {
    if (!settingsOpen) return
    const handleEscape = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [settingsOpen])

  useEffect(() => () => clearTimeout(pasteTimerRef.current), [])

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }, [])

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

  const fontFamily = FONT_OPTIONS.find((f) => f.value === settings.font)?.family

  return (
    <main className="wall" ref={wallRef}>
      {hits.map((hit) => (
        <Hit
          key={hit.id}
          id={hit.id}
          char={hit.char}
          x={hit.x}
          y={hit.y}
          angle={hit.angle}
          fontFamily={fontFamily}
          impactSize={settings.impactSize}
          holdMs={settings.holdMs}
          fadeMs={settings.fadeMs}
          onDone={removeHit}
        />
      ))}

      <canvas ref={effectRef} className="effect-canvas" />

      <div className="target-box" style={{ left: target.x, top: target.y }} />

      <Gun {...getGunAim(target)} shot={shotCount} />

      {settings.showDebug && (
        <div className="debug-panel">
          <div>입력: {draft || '(없음)'}</div>
          <div>입력창 포커스: {isFocused ? '예' : '아니오'}</div>
          <div>
            목표: {Math.round(target.x)}, {Math.round(target.y)}
          </div>
        </div>
      )}

      <button
        type="button"
        className="settings-button"
        onClick={() => setSettingsOpen(true)}
        aria-label="설정 열기"
      >
        <img src="/settings-icon.png" alt="" draggable="false" />
      </button>

      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          onChange={updateSetting}
          onClose={() => setSettingsOpen(false)}
        />
      )}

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
