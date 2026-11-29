import { useRef } from 'react'

export function useTypingFire(onFire, onPaste) {
  const inputRef = useRef(null)
  const firedRef = useRef(0)

  const fireUpTo = (value, end) => {
    for (let i = firedRef.current; i < end; i++) {
      onFire(value[i])
    }
    firedRef.current = Math.max(firedRef.current, end)
  }

  const handleInput = (e) => {
    const { value } = e.target
    const composing = e.nativeEvent.isComposing

    if (firedRef.current > value.length) {
      firedRef.current = value.length
    }

    if (e.nativeEvent.inputType === 'insertFromPaste') {
      const pasted = value.slice(firedRef.current)
      e.target.value = ''
      firedRef.current = 0
      onPaste(pasted)
      return
    }

    fireUpTo(value, composing ? value.length - 1 : value.length)

    if (!composing && firedRef.current === value.length) {
      e.target.value = ''
      firedRef.current = 0
    }
  }

  const handleCompositionEnd = (e) => {
    fireUpTo(e.target.value, e.target.value.length)
  }

  return { inputRef, handleInput, handleCompositionEnd }
}
