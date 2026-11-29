import { useRef } from 'react'

// 숨겨진 입력창의 입력을 글자 발사로 바꾼다.
// 한글은 조합 중인 마지막 글자가 확정되기 전에는 발사하지 않는다(예: "감" 다음 "ㅈ"을 누를 때 "감" 발사).
// firedRef는 입력창 값 중 이미 발사한 글자 수다. 입력창은 모두 발사하면 비운다.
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

    // 붙여넣기는 한 번에 여러 글자가 들어오므로 일반 입력과 분리해서 큐로 넘긴다.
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
