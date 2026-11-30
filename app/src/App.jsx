import { useCallback, useEffect, useRef, useState } from 'react'
import Gun from './components/Gun'
import Hit from './components/Hit'
import SettingsPanel from './components/SettingsPanel'
import { DEFAULT_SETTINGS, FONT_OPTIONS } from './config'
import { useImpactParticles } from './hooks/useImpactParticles'
import { useScreenShake } from './hooks/useScreenShake'
import { useTypingFire } from './hooks/useTypingFire'
import './App.css'

// 벽 가장자리 여백(px), 줄 간격(px), 글자를 쓸 수 있는 세로 한계(화면 높이 비율)
const EDGE_MARGIN = 80
const LINE_HEIGHT = 72
const WALL_BOTTOM_RATIO = 0.9

// 엔터를 눌렀을 때 쓰는 랜덤 목표 좌표 (여백 안쪽)
function randomTarget() {
  const width = window.innerWidth
  const bottom = window.innerHeight * WALL_BOTTOM_RATIO
  return {
    x: EDGE_MARGIN + Math.random() * (width - EDGE_MARGIN * 2),
    y: EDGE_MARGIN + Math.random() * (bottom - EDGE_MARGIN),
  }
}

// 글자가 발사된 뒤 다음 글자 위치를 계산한다.
// 한 방향으로 이어 쓰다가 벽 끝에 닿으면 다음 줄(또는 다음 세로줄)의 시작 지점으로 넘어간다.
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

// 총 조준 계산 상수.
// PERSPECTIVE는 Gun 장면의 CSS perspective(App.css .gun-scene)와 같아야 한다.
// WALL_DEPTH는 맞은편 벽까지의 가상 거리, GUN_PIVOT은 총의 회전 중심(노리쇠) 위치다.
const PERSPECTIVE = 600
const WALL_DEPTH = 12000
const GUN_PIVOT = { y: -100, z: 25 }

// 화면 좌표(목표)를 바라보는 총의 yaw(좌우), pitch(상하) 각도를 구한다.
// 1) 목표 좌표를 벽 위의 3D 점으로 옮긴 뒤 2) 노리쇠에서 그 점까지의 방향 벡터를 만들고
// 3) 그 벡터에서 각도를 역산한다. 결과는 Gun에서 rotateX(pitch) rotateY(-yaw)로 적용된다.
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
  // targetRef: 마우스/엔터로 정한 기준 좌표
  // runRef: 기준 좌표에서 이어 쓰는 현재 위치 (null이면 기준 좌표에서 시작)
  // frameRef: 마우스 이동 상태 업데이트를 프레임당 한 번으로 묶는 rAF 아이디
  const targetRef = useRef(target)
  const runRef = useRef(null)
  const idRef = useRef(0)
  const frameRef = useRef(null)
  // 붙여넣기 글자 큐와 그 글자를 순서대로 발사하는 타이머
  const pasteQueueRef = useRef([])
  const pasteTimerRef = useRef(null)
  const { elementRef: wallRef, shake } = useScreenShake()
  const { canvasRef: effectRef, emitImpact } = useImpactParticles()

  const removeHit = useCallback((id) => {
    setHits((prev) => prev.filter((hit) => hit.id !== id))
  }, [])

  // 기준 좌표를 바꾸면 이어 쓰기 상태(runRef)를 초기화한다.
  const moveTarget = (pos) => {
    targetRef.current = pos
    runRef.current = null
    setTarget(pos)
  }

  // 글자 하나를 현재 위치에 발사한다. 발사 효과(흔들림, 파편, 불꽃, 반동)를 함께 실행하고
  // 다음 위치를 미리 계산해 둔다. 총과 목표 박스는 다음 위치를 향하도록 setTarget한다.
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

  // 붙여넣기 글자를 설정한 간격마다 하나씩 발사한다. 큐가 빌 때까지 타이머를 이어 간다.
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

    // 키 입력은 숨겨진 입력창으로 받는다. 설정 패널이 열려 있으면 입력창을 blur하여 글자가 발사되지 않게 한다.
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
        <img src={`${import.meta.env.BASE_URL}settings-icon.png`} alt="" draggable="false" />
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
