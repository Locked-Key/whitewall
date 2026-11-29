import { memo } from 'react'

// 면끼리 겹치게 늘리는 픽셀 값. 면 사이의 얇은 틈을 막는다.
const FACE_OVERLAP = 1

// 직육면체 하나를 6개의 면으로 만든다. 각 면은 중심이 박스 중심에 오도록 배치하고,
// rotateX/rotateY/translateZ로 상자의 면 위치에 붙인다.
function Box3D({ className, width, height, depth, x, y, z, rotate = '', color }) {
  const faces = [
    { w: width, h: height, transform: `translateZ(${depth / 2}px)`, shade: 1 },
    { w: width, h: height, transform: `rotateY(180deg) translateZ(${depth / 2}px)`, shade: 0.6 },
    { w: depth, h: height, transform: `rotateY(90deg) translateZ(${width / 2}px)`, shade: 0.75 },
    { w: depth, h: height, transform: `rotateY(-90deg) translateZ(${width / 2}px)`, shade: 0.7 },
    { w: width, h: depth, transform: `rotateX(90deg) translateZ(${height / 2}px)`, shade: 1.25 },
    { w: width, h: depth, transform: `rotateX(-90deg) translateZ(${height / 2}px)`, shade: 0.5 },
  ]

  return (
    <div
      className={`box3d ${className}`}
      style={{ transform: `translate3d(${x}px, ${y}px, ${z}px) ${rotate}` }}
    >
      {faces.map((face, i) => (
        <div
          key={i}
          className="box3d-face"
          style={{
            width: face.w + FACE_OVERLAP,
            height: face.h + FACE_OVERLAP,
            marginLeft: -(face.w + FACE_OVERLAP) / 2,
            marginTop: -(face.h + FACE_OVERLAP) / 2,
            background: color,
            filter: `brightness(${face.shade})`,
            transform: face.transform,
          }}
        />
      ))}
    </div>
  )
}

export default memo(Box3D)
