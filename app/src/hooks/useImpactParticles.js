import { useEffect, useRef } from 'react'
import {
  DEBRIS_GRAVITY,
  DEBRIS_LIFE_MS,
  DEBRIS_MAX_SPEED,
  DEBRIS_MIN_SPEED,
  FLAME_LIFE_MS,
  FLAME_MAX_RADIUS,
  FLAME_MAX_SPEED,
  FLAME_MIN_RADIUS,
  FLAME_MIN_SPEED,
  FLAME_RISE,
} from '../config'

// 파편(debris)과 불꽃(flame)을 하나의 캔버스에 그리는 파티클 시스템.
// 파티클이 없으면 requestAnimationFrame 루프를 멈춰서 불필요한 연산을 막는다.
const DEBRIS_COLORS = ['#1a1a1a', '#4a4a4a', '#8a8a8a', '#c8c8c8']

function randomSpeed(min, max) {
  return min + Math.random() * (max - min)
}

function createDebris(x, y) {
  const angle = Math.random() * Math.PI * 2
  const speed = randomSpeed(DEBRIS_MIN_SPEED, DEBRIS_MAX_SPEED)
  return {
    type: 'debris',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: 3 + Math.random() * 5,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.4,
    color: DEBRIS_COLORS[Math.floor(Math.random() * DEBRIS_COLORS.length)],
    age: 0,
    life: DEBRIS_LIFE_MS,
  }
}

function createFlame(x, y) {
  const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8
  const speed = randomSpeed(FLAME_MIN_SPEED, FLAME_MAX_SPEED)
  return {
    type: 'flame',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: randomSpeed(FLAME_MIN_RADIUS, FLAME_MAX_RADIUS),
    age: 0,
    life: FLAME_LIFE_MS * randomSpeed(0.7, 1.3),
  }
}

function flameColor(progress) {
  if (progress < 0.4) return '#ffd23f'
  if (progress < 0.7) return '#ff8c00'
  return '#d43d00'
}

function drawDebris(ctx, p) {
  ctx.save()
  ctx.globalAlpha = 1 - p.age / p.life
  ctx.translate(p.x, p.y)
  ctx.rotate(p.rotation)
  ctx.fillStyle = p.color
  ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
  ctx.restore()
}

function drawFlame(ctx, p) {
  const progress = p.age / p.life
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 1 - progress
  ctx.fillStyle = flameColor(progress)
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.radius * (1 - progress * 0.6), 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function useImpactParticles() {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const frameRef = useRef(null)
  const lastTimeRef = useRef(0)

  const tick = (now) => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dt = Math.min((now - lastTimeRef.current) / 16.67, 3)
    lastTimeRef.current = now

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    particlesRef.current = particlesRef.current.filter((p) => p.age < p.life)

    for (const p of particlesRef.current) {
      p.age += dt * 16.67
      p.x += p.vx * dt
      p.y += p.vy * dt

      if (p.type === 'debris') {
        p.vy += DEBRIS_GRAVITY * dt
        p.rotation += p.spin * dt
        drawDebris(ctx, p)
      } else {
        p.vy -= FLAME_RISE * dt
        p.vx *= Math.pow(0.96, dt)
        p.vy *= Math.pow(0.96, dt)
        drawFlame(ctx, p)
      }
    }

    frameRef.current =
      particlesRef.current.length > 0 ? requestAnimationFrame(tick) : null
  }

  const emitImpact = (x, y, debrisCount, flameCount) => {
    for (let i = 0; i < debrisCount; i++) {
      particlesRef.current.push(createDebris(x, y))
    }
    for (let i = 0; i < flameCount; i++) {
      particlesRef.current.push(createFlame(x, y))
    }
    if (frameRef.current === null) {
      lastTimeRef.current = performance.now()
      frameRef.current = requestAnimationFrame(tick)
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(frameRef.current)
    }
  }, [])

  return { canvasRef, emitImpact }
}
