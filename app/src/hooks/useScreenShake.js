import { useCallback, useEffect, useRef } from 'react'
import { SHAKE_DURATION_MS } from '../config'

// 벽 요소의 transform을 직접 바꿔 화면을 흔든다.
// React 상태를 쓰지 않아서 흔들림 프레임마다 다시 그리지 않는다.
export function useScreenShake() {
  const elementRef = useRef(null)
  const frameRef = useRef(null)

  const shake = useCallback((intensity) => {
    if (intensity <= 0) return

    cancelAnimationFrame(frameRef.current)
    const start = performance.now()

    const tick = (now) => {
      const element = elementRef.current
      const elapsed = now - start

      if (elapsed >= SHAKE_DURATION_MS) {
        if (element) element.style.transform = ''
        frameRef.current = null
        return
      }

      const power = (1 - elapsed / SHAKE_DURATION_MS) * intensity
      const x = (Math.random() * 2 - 1) * power
      const y = (Math.random() * 2 - 1) * power
      if (element) element.style.transform = `translate(${x}px, ${y}px)`
      frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  return { elementRef, shake }
}
