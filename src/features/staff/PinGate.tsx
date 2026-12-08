import { useState, type FormEvent } from 'react'
import { Banner } from '../../components/Banner'
import { ArrowLeftIcon } from '../../components/icons'
import { PinInput } from '../../components/PinInput'
import { useNow } from '../../hooks/useNow'
import { getBackend } from '../../lib/backend'
import type { PinResult, Station } from '../../lib/backend/types'
import { formatDateTimeId, formatLockedUntil } from '../../lib/time'

interface PinGateProps {
  station: Station
  onVerified: (pin: string) => void
  onBack: () => void
}

export function PinGate({ station, onVerified, onBack }: PinGateProps) {
  const now = useNow(30_000)
  const [pin, setPin] = useState('')
  const [result, setResult] = useState<PinResult | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const lockedUntil =
    result && !result.ok && result.error === 'PIN_LOCKED' ? result.locked_until : null
  const isLocked = Boolean(lockedUntil && new Date(lockedUntil).getTime() > now)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (pin.length !== 4) {
      setResult({
        ok: false,
        error: 'PIN_INVALID',
        attempts_left: undefined,
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await getBackend().verifyStationPin(station.id, pin)
      if (response.ok) {
        onVerified(pin)
        return
      }
      setResult(response)
      if (response.error === 'PIN_INVALID') {
        setPin('')
      }
    } catch {
      setResult({ ok: false, error: 'PIN_INVALID' })
    } finally {
      setSubmitting(false)
    }
  }

  const invalidMessage =
    result && !result.ok && result.error === 'PIN_INVALID'
      ? result.attempts_left === undefined
        ? 'Masukkan PIN 4 digit.'
        : `PIN salah, sisa ${result.attempts_left} percobaan.`
      : null

  return (
    <div className="pin-gate">
      <div className="staff-panel">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>
          <ArrowLeftIcon width={14} height={14} />
          Ganti SPBU
        </button>
        <h1 className="staff-panel__title">Masukkan PIN</h1>

        <div className="pin-gate__station">
          <p className="pin-gate__station-name">{station.name}</p>
          <p className="text-muted">{station.address}</p>
        </div>

        {isLocked && lockedUntil && (
          <div className="pin-gate__lock">
            <Banner tone="warning" title="SPBU terkunci sementara">
              Coba lagi dalam {formatLockedUntil(lockedUntil, now)} (pukul{' '}
              {formatDateTimeId(lockedUntil)}).
            </Banner>
          </div>
        )}

        {invalidMessage && !isLocked && (
          <Banner tone="error" title="PIN tidak cocok">
            {invalidMessage}
          </Banner>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <PinInput
            value={pin}
            onChange={(value) => {
              setPin(value)
              if (invalidMessage) setResult(null)
            }}
            label="PIN SPBU"
            hint="4 digit angka milik SPBU."
            disabled={submitting || isLocked}
            autoFocus
          />

          <div className="pinpad" role="group" aria-label="Papan angka PIN">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
              <button
                key={d}
                type="button"
                className="pinpad__key"
                disabled={submitting || isLocked || pin.length >= 4}
                onClick={() => setPin((prev) => (prev.length < 4 ? prev + d : prev))}
              >
                {d}
              </button>
            ))}
            <span aria-hidden="true" />
            <button
              type="button"
              className="pinpad__key"
              disabled={submitting || isLocked || pin.length >= 4}
              onClick={() => setPin((prev) => (prev.length < 4 ? prev + '0' : prev))}
            >
              0
            </button>
            <button
              type="button"
              className="pinpad__key pinpad__key--del"
              disabled={submitting || isLocked || pin.length === 0}
              onClick={() => setPin((prev) => prev.slice(0, -1))}
              aria-label="Hapus satu digit"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 4H8a2 2 0 0 0-1.4.6L3 12l3.6 7.4A2 2 0 0 0 8 20h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z" />
                <path d="m19 9-6 6M13 9l6 6" />
              </svg>
            </button>
          </div>
          <p className="pinpad__hint">Gunakan papan angka atau ketik langsung.</p>

          <button
            type="submit"
            className="btn btn--primary btn--block btn--save"
            disabled={submitting || isLocked || pin.length !== 4}
          >
            {submitting ? 'Memverifikasi…' : 'Verifikasi PIN'}
          </button>
        </form>
      </div>
    </div>
  )
}
