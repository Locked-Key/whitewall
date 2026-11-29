import Box3D from './Box3D'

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
