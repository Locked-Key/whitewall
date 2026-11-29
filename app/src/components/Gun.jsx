import Box3D from './Box3D'

// 권총 3D 장면.
// gun-rig는 노리쇠(App.css의 transform-origin)를 중심으로 yaw/pitch만큼 회전한다.
// shot이 바뀌면 gun-kick 래퍼를 새로 만들어 반동과 총구 불꽃 애니메이션을 다시 시작한다.
export default function Gun({ yaw, pitch, shot }) {
  return (
    <div className="gun-scene" aria-hidden="true">
      <div
        className="gun-rig"
        style={{ transform: `rotateX(${pitch}deg) rotateY(${-yaw}deg)` }}
      >
        <div key={shot} className={shot ? 'gun-kick' : 'gun-kick idle'}>
          <Box3D
            className="gun-grip"
            width={25}
            height={80}
            depth={35}
            x={0}
            y={-55}
            z={10}
            rotate="rotateX(12deg)"
            color="#1e1e1e"
          />
          <Box3D
            className="gun-slide"
            width={26}
            height={30}
            depth={130}
            x={0}
            y={-100}
            z={-40}
            color="#2b2b2b"
          />
          <div className="muzzle-flash" />
        </div>
      </div>
    </div>
  )
}
