export const DEFAULT_SETTINGS = {
  direction: 'right',
  charSpacing: 56,
  font: 'gothic',
  angle: 0,
  randomAngle: false,
  randomAngleRange: 30,
  impactSize: 120,
  pasteIntervalMs: 50,
  holdMs: 3000,
  fadeMs: 1500,
  shakeIntensity: 4,
  debrisCount: 12,
  flameCount: 10,
  showDebug: false,
}

export const DIRECTION_OPTIONS = [
  { value: 'right', label: '오른쪽' },
  { value: 'down', label: '아래' },
]

export const FONT_OPTIONS = [
  { value: 'gothic', label: '고딕', family: "'Malgun Gothic', sans-serif" },
  { value: 'batang', label: '명조', family: 'Batang, serif' },
  { value: 'gungsuh', label: '궁서', family: 'Gungsuh, serif' },
  { value: 'mono', label: '모노', family: 'Consolas, monospace' },
  { value: 'brush', label: '필기체', family: "'Brush Script MT', cursive" },
]

export const SHAKE_DURATION_MS = 180
export const DEBRIS_MIN_SPEED = 3
export const DEBRIS_MAX_SPEED = 9
export const DEBRIS_GRAVITY = 0.35
export const DEBRIS_LIFE_MS = 900
export const FLAME_MIN_SPEED = 1
export const FLAME_MAX_SPEED = 4
export const FLAME_MIN_RADIUS = 8
export const FLAME_MAX_RADIUS = 18
export const FLAME_RISE = 0.08
export const FLAME_LIFE_MS = 450
