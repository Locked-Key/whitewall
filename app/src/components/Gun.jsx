export default function Gun({ angle }) {
  return (
    <div className="gun" style={{ transform: `rotate(${angle}deg)` }}>
      <div className="gun-barrel" />
      <div className="gun-body" />
    </div>
  )
}
