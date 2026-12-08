import { useId } from 'react'
import { onlyDigits } from '../lib/validation'

interface PinInputProps {
  value: string
  onChange: (value: string) => void
  label?: string
  hint?: string
  error?: string | null
  disabled?: boolean
  autoFocus?: boolean
}

export function PinInput({
  value,
  onChange,
  label = 'PIN 4 digit',
  hint,
  error,
  disabled = false,
  autoFocus = false,
}: PinInputProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="pin-input">
      <label className="field__label" htmlFor={id}>
        {label}
        <span className="req" aria-hidden="true">
          *
        </span>
      </label>
      <input
        id={id}
        className={
          error ? 'pin-input__field pin-input__field--error' : 'pin-input__field'
        }
        type="password"
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]{4}"
        maxLength={4}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(event) => onChange(onlyDigits(event.target.value, 4))}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
      />
      {hint && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
