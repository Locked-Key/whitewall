export default function Box3D({ className, width, height, depth, x, y, z, rotate = '', color }) {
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
            width: face.w,
            height: face.h,
            marginLeft: -face.w / 2,
            marginTop: -face.h / 2,
            background: color,
            filter: `brightness(${face.shade})`,
            transform: face.transform,
          }}
        />
      ))}
    </div>
  )
}
