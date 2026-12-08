import { useId, type CSSProperties } from 'react'
import { LEVEL_KOSONG_MAX, LEVEL_TERSEDIA_MIN, statusFromLevel } from '../lib/level'
import { StatusPill } from './StatusPill'

interface LevelInputProps {
  fuelLabel: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  disabled?: boolean
}

function parse(raw: string): number | undefined {
  if (raw === '') return undefined
  const n = Math.round(Number(raw))
  return Number.isNaN(n) ? undefined : Math.min(100, Math.max(0, n))
}

export function LevelInput({ fuelLabel, value, onChange, disabled = false }: LevelInputProps) {
  const id = useId()
  const status = value === undefined ? 'unknown' : statusFromLevel(value)
  return (
    <div className={`level-input level-input--${status}`}>
      <div className="level-input__head">
        <label className="level-input__label" htmlFor={`${id}-num`}>
          {fuelLabel}
        </label>
        <StatusPill status={status} />
      </div>
      <div className="lv-bar" aria-hidden="true">
        <i style={{ width: `${value ?? 0}%` }} />
        <u style={{ left: `${LEVEL_KOSONG_MAX}%` }} />
        <u style={{ left: `${LEVEL_TERSEDIA_MIN}%` }} />
      </div>
      <div className="level-input__row">
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={value ?? 0}
          disabled={disabled}
          aria-label={`Geser level ${fuelLabel}`}
          style={{ '--lv': `${value ?? 0}%` } as CSSProperties}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <div className="level-input__num">
          <input
            id={`${id}-num`}
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            placeholder="–"
            value={value ?? ''}
            disabled={disabled}
            onChange={(event) => onChange(parse(event.target.value))}
          />
          <span>%</span>
        </div>
      </div>
      <div className="lv-quick" role="group" aria-label={`Isi cepat ${fuelLabel}`}>
        {[0, 25, 50, 75, 100].map((v) => (
          <button key={v} type="button" disabled={disabled} onClick={() => onChange(v)}>{v}%</button>
        ))}
      </div>
    </div>
  )
}
