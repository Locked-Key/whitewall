import { DIRECTION_OPTIONS, FONT_OPTIONS } from '../config'

function SliderRow({ label, value, min, max, step, format, onChange }) {
  return (
    <label className="settings-row">
      <span>{label}</span>
      <span className="settings-control">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <output>{format(value)}</output>
      </span>
    </label>
  )
}

function SelectRow({ label, value, options, onChange }) {
  return (
    <label className="settings-row">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function CheckRow({ label, checked, onChange }) {
  return (
    <label className="settings-row">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  )
}

const toSeconds = (ms) => `${(ms / 1000).toFixed(1)}초`

export default function SettingsPanel({ settings, onChange, onClose }) {
  const set = (key) => (value) => onChange(key, value)

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div
        className="settings-panel"
        role="dialog"
        aria-label="설정"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="settings-header">
          <h2>설정</h2>
          <button
            type="button"
            className="settings-close"
            onClick={onClose}
            aria-label="닫기"
          >
            ×
          </button>
        </header>

        <SelectRow
          label="방향"
          value={settings.direction}
          options={DIRECTION_OPTIONS}
          onChange={set('direction')}
        />
        <SliderRow
          label="글자 간격"
          value={settings.charSpacing}
          min={30}
          max={120}
          step={2}
          format={(v) => `${v}px`}
          onChange={set('charSpacing')}
        />
        <CheckRow
          label="무작위 각도"
          checked={settings.randomAngle}
          onChange={set('randomAngle')}
        />
        <SliderRow
          label="무작위 각도 범위 (±)"
          value={settings.randomAngleRange}
          min={0}
          max={90}
          step={1}
          format={(v) => `${v}°`}
          onChange={set('randomAngleRange')}
        />
        <SelectRow
          label="폰트"
          value={settings.font}
          options={FONT_OPTIONS}
          onChange={set('font')}
        />
        <SliderRow
          label="글자 각도"
          value={settings.angle}
          min={-90}
          max={90}
          step={1}
          format={(v) => `${v}°`}
          onChange={set('angle')}
        />
        <SliderRow
          label="탄흔 크기"
          value={settings.impactSize}
          min={40}
          max={300}
          step={5}
          format={(v) => `${v}px`}
          onChange={set('impactSize')}
        />
        <SliderRow
          label="붙여넣기 발사 간격"
          value={settings.pasteIntervalMs}
          min={10}
          max={300}
          step={10}
          format={(v) => `${v}ms`}
          onChange={set('pasteIntervalMs')}
        />
        <SliderRow
          label="잔상 유지 시간"
          value={settings.holdMs}
          min={0}
          max={10000}
          step={100}
          format={toSeconds}
          onChange={set('holdMs')}
        />
        <SliderRow
          label="잔상 사라짐 시간"
          value={settings.fadeMs}
          min={100}
          max={5000}
          step={100}
          format={toSeconds}
          onChange={set('fadeMs')}
        />
        <SliderRow
          label="화면 흔들림 (0이면 끔)"
          value={settings.shakeIntensity}
          min={0}
          max={20}
          step={1}
          format={(v) => `${v}`}
          onChange={set('shakeIntensity')}
        />
        <SliderRow
          label="불꽃 개수 (0이면 끔)"
          value={settings.flameCount}
          min={0}
          max={30}
          step={1}
          format={(v) => `${v}개`}
          onChange={set('flameCount')}
        />
        <SliderRow
          label="파편 개수 (0이면 끔)"
          value={settings.debrisCount}
          min={0}
          max={40}
          step={1}
          format={(v) => `${v}개`}
          onChange={set('debrisCount')}
        />
        <CheckRow
          label="디버그 패널 표시"
          checked={settings.showDebug}
          onChange={set('showDebug')}
        />
      </div>
    </div>
  )
}
