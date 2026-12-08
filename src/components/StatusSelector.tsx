import { useId } from 'react'
import {
  SELECTABLE_STATUSES,
  STATUS_LABELS,
  type SelectableStatus,
} from '../lib/constants'

interface StatusSelectorProps {
  fuelKey: string
  fuelLabel: string
  value: SelectableStatus | undefined
  onChange: (value: SelectableStatus | undefined) => void
  disabled?: boolean
}

const OPTIONS: Array<SelectableStatus | 'none'> = [...SELECTABLE_STATUSES, 'none']

function optionLabel(option: SelectableStatus | 'none'): string {
  return option === 'none' ? 'Belum ada data' : STATUS_LABELS[option]
}

export function StatusSelector({
  fuelKey,
  fuelLabel,
  value,
  onChange,
  disabled = false,
}: StatusSelectorProps) {
  const labelId = useId()
  const name = `status-${fuelKey}`

  return (
    <div
      className="status-selector"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      <div className="status-selector__head">
        <span className="status-selector__label" id={labelId}>
          {fuelLabel}
        </span>
        <span className="status-selector__current">
          {value ? STATUS_LABELS[value] : 'Belum ada data'}
        </span>
      </div>
      <div className="status-selector__options">
        {OPTIONS.map((option) => {
          const checked = option === 'none' ? value === undefined : value === option
          return (
            <label
              key={option}
              className={[
                'status-option',
                option === 'none' ? 'status-option--none' : `status-option--${option}`,
                checked ? 'status-option--checked' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={checked}
                disabled={disabled}
                onChange={() =>
                  onChange(option === 'none' ? undefined : (option as SelectableStatus))
                }
              />
              <span>{optionLabel(option)}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}
