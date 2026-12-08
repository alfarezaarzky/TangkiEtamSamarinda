import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Banner, type BannerTone } from '../../components/Banner'
import { PinInput } from '../../components/PinInput'
import { StatusPill } from '../../components/StatusPill'
import { LevelInput } from '../../components/LevelInput'
import { checkLimit, formatWait, recordSave, STAFF_LIMITS } from '../../lib/staff-limits'
import { StaffConsole } from './StaffConsole'
import { HistoryIcon, KeyIcon } from '../../components/icons'
import { useNow } from '../../hooks/useNow'
import { getBackend } from '../../lib/backend'
import type { PinResult, Station, UpdateStockItem } from '../../lib/backend/types'
import {
  FUEL_TYPES,
  fuelLabel,
  NOTE_MAX_LENGTH,
  PIN_PATTERN,
  QUEUE_LABELS,
  QUICK_NOTE_PRESETS,
  SELECTABLE_QUEUE_LEVELS,
  type FuelType,
  type QueueLevel,
  type SelectableStatus,
} from '../../lib/constants'
import { LEVEL_KOSONG_MAX, LEVEL_TERSEDIA_MIN, levelFromStatus, statusFromLevel } from '../../lib/level'
import { stationKeys } from '../../lib/queryKeys'
import { formatDateTimeId, formatLockedUntil, relativeTimeId } from '../../lib/time'
import { validateNote, validateStaffName } from '../../lib/validation'
import { useStationHistory } from '../public-board/useStations'

interface StockEditorProps {
  station: Station
  /** PIN SPBU (mode petugas). Mode admin tidak memakai PIN. */
  pin?: string
  mode?: 'staff' | 'admin'
  onPinChanged?: (newPin: string) => void
  onSignOut: () => void
}

type Selections = Record<FuelType, SelectableStatus | undefined>
type Levels = Record<FuelType, number | undefined>

interface FieldErrors {
  staffName?: string
  note?: string
  items?: string
}

interface Notice {
  tone: BannerTone
  title: string
  body: string
}

function buildLevels(station: Station): Levels {
  const initial = {} as Levels
  for (const fuel of FUEL_TYPES) {
    const stock = station.fuel_stocks.find((item) => item.fuel_type === fuel.key)
    initial[fuel.key] = stock && stock.status !== 'unknown' ? levelFromStatus(stock.status) : undefined
  }
  return initial
}

function mapError(message: string): string {
  switch (message) {
    case 'NO_ITEMS':
      return 'Isi indikator minimal satu jenis BBM sebelum menyimpan.'
    case 'STAFF_NAME_REQUIRED':
      return 'Nama petugas wajib diisi.'
    case 'NOTE_TOO_LONG':
      return `Catatan maksimal ${NOTE_MAX_LENGTH} karakter.`
    default:
      return 'Gagal menyimpan pembaruan. Coba lagi.'
  }
}

export function StockEditor({
  station,
  pin,
  mode = 'staff',
  onPinChanged,
  onSignOut,
}: StockEditorProps) {
  const queryClient = useQueryClient()
  const now = useNow(30_000)
  const { data: history = [] } = useStationHistory(station.id, 5)

  const [staffName, setStaffName] = useState('')
  const [note, setNote] = useState(station.note_text ?? '')
  const [queueLevel, setQueueLevel] = useState<QueueLevel>(
    station.queue_level ?? 'unknown',
  )
  const [levels, setLevels] = useState<Levels>(() => buildLevels(station))
  // Status ditentukan otomatis dari nilai indikator.
  const selections = {} as Selections
  for (const fuel of FUEL_TYPES) {
    const level = levels[fuel.key]
    selections[fuel.key] = level === undefined ? undefined : statusFromLevel(level)
  }
  const preview: Station = {
    ...station,
    fuel_stocks: station.fuel_stocks.map((f) => ({ ...f, status: selections[f.fuel_type] ?? f.status })),
  }
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const [pinResult, setPinResult] = useState<PinResult | null>(null)
  const [saving, setSaving] = useState(false)

  // Fitur Ganti PIN (PRD FR-S8)
  const [showPinForm, setShowPinForm] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinNotice, setPinNotice] = useState<Notice | null>(null)
  const [changingPin, setChangingPin] = useState(false)

  const lockedUntil =
    pinResult && !pinResult.ok && pinResult.error === 'PIN_LOCKED'
      ? pinResult.locked_until
      : null
  const isLocked = Boolean(lockedUntil && new Date(lockedUntil).getTime() > now)

  function updateLevel(fuel: FuelType, value: number | undefined) {
    setLevels((prev) => ({ ...prev, [fuel]: value }))
    setFieldErrors((prev) => ({ ...prev, items: undefined }))
    if (notice?.tone === 'error') setNotice(null)
  }

  function applyPreset(status: SelectableStatus) {
    if (status === 'kosong' && !window.confirm('Tandai SEMUA BBM kosong? Publik akan melihat SPBU kehabisan stok.')) return
    const next = {} as Levels
    for (const fuel of FUEL_TYPES) next[fuel.key] = levelFromStatus(status)
    setLevels(next)
    setFieldErrors((prev) => ({ ...prev, items: undefined }))
  }

  function applyNotePreset(preset: string) {
    setNote(preset.slice(0, NOTE_MAX_LENGTH))
    setFieldErrors((prev) => ({ ...prev, note: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isLocked || saving) return

    // Batas kuota hanya berlaku untuk petugas; admin memiliki akses penuh.
    if (mode === 'staff') {
      const gate = checkLimit(station.id, Date.now())
      if (!gate.ok) {
        setNotice({
          tone: 'error',
          title: 'Batas pembaruan petugas',
          body:
            gate.reason === 'cooldown'
              ? `Tunggu ${formatWait(gate.waitMs)} sebelum memperbarui lagi (jeda ${STAFF_LIMITS.cooldownMs / 60_000} menit).`
              : `Batas ${STAFF_LIMITS.perHour} pembaruan per jam tercapai. Coba lagi dalam ${formatWait(gate.waitMs)}.`,
        })
        return
      }
    }

    const staffNameError = validateStaffName(staffName)
    const noteError = validateNote(note)
    const items: UpdateStockItem[] = FUEL_TYPES.filter((fuel) => selections[fuel.key]).map(
      (fuel) => ({
        fuel_type: fuel.key,
        status: selections[fuel.key] as SelectableStatus,
      }),
    )
    const itemsError = items.length === 0 ? 'Isi indikator minimal satu jenis BBM.' : undefined

    const errors: FieldErrors = {
      staffName: staffNameError ?? undefined,
      note: noteError ?? undefined,
      items: itemsError,
    }
    setFieldErrors(errors)

    if (staffNameError || noteError || itemsError) {
      setNotice({
        tone: 'error',
        title: 'Belum bisa disimpan',
        body: 'Periksa kembali isian yang ditandai.',
      })
      return
    }

    setSaving(true)
    setNotice(null)
    try {
      const payload = { stationId: station.id, staffName, note, queueLevel, items }
      const result =
        mode === 'admin'
          ? await getBackend().adminUpdateStock(payload)
          : await getBackend().updateStock({ ...payload, pin: pin ?? '' })

      if (result.ok) {
        if (mode === 'staff') recordSave(station.id, Date.now())
        setPinResult(null)
        setNotice({
          tone: 'success',
          title: 'Tersimpan',
          body: `${result.updated} jenis BBM diperbarui. Data publik ikut berubah.`,
        })
        await queryClient.invalidateQueries({ queryKey: stationKeys.all })
      } else {
        setPinResult(result)
        if (result.error === 'PIN_LOCKED') {
          setNotice({
            tone: 'warning',
            title: 'SPBU terkunci',
            body: 'Terlalu banyak percobaan PIN. Tunggu sampai waktu buka kunci.',
          })
        } else {
          setNotice({
            tone: 'error',
            title: 'PIN tidak cocok',
            body: 'PIN salah sehingga pembaruan tidak disimpan.',
          })
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setNotice({ tone: 'error', title: 'Gagal menyimpan', body: mapError(message) })
    } finally {
      setSaving(false)
    }
  }

  async function handleChangePin(event: FormEvent) {
    event.preventDefault()
    setPinNotice(null)

    if (!pin || !onPinChanged) return
    if (!PIN_PATTERN.test(newPin)) {
      setPinNotice({
        tone: 'error',
        title: 'PIN baru tidak valid',
        body: 'PIN harus tepat 4 digit angka.',
      })
      return
    }
    if (newPin !== confirmPin) {
      setPinNotice({
        tone: 'error',
        title: 'Konfirmasi tidak cocok',
        body: 'Pastikan kedua kolom PIN baru sama.',
      })
      return
    }

    setChangingPin(true)
    try {
      const result = await getBackend().changeStationPin(station.id, pin, newPin)
      if (result.ok) {
        onPinChanged(newPin)
        setNewPin('')
        setConfirmPin('')
        setPinNotice({
          tone: 'success',
          title: 'PIN diperbarui',
          body: 'PIN baru aktif sekarang dan berlaku untuk shift berikutnya.',
        })
      } else {
        setPinNotice({
          tone: 'error',
          title: 'Gagal mengganti PIN',
          body:
            result.error === 'PIN_LOCKED'
              ? 'SPBU sedang terkunci sementara.'
              : 'PIN saat ini tidak cocok atau format salah.',
        })
      }
    } catch {
      setPinNotice({
        tone: 'error',
        title: 'Gagal mengganti PIN',
        body: 'Terjadi kesalahan saat menyimpan PIN baru.',
      })
    } finally {
      setChangingPin(false)
    }
  }

  return (
    <div className="staff-panel" style={{ maxWidth: 'none' }}>
      <div className="session-bar">
        <div className="session-bar__info">
          <span className="session-bar__name">{station.name}</span>
          <span className="session-bar__meta">
            {station.code ? `No. ${station.code} · ` : ''}
            {station.district ? `Kec. ${station.district}` : station.address}
          </span>
        </div>
        {mode === 'admin' && <span className="meta-chip meta-chip--warn">Akses admin</span>}
        <button type="button" className="btn btn--ghost btn--sm" onClick={onSignOut}>
          Ganti SPBU
        </button>
      </div>

      <div className="editor-grid">
        <form className="editor-main" onSubmit={handleSubmit} noValidate>
          <div>
            <h1 className="staff-panel__title">Perbarui Stok BBM</h1>
            <p className="staff-panel__desc">
              {mode === 'admin'
                ? 'Akses penuh admin: tanpa PIN SPBU dan tanpa batas kuota.'
                : 'Geser level tiap BBM; status dan pratinjau publik berubah otomatis.'}
            </p>
          </div>

          {isLocked && lockedUntil && (
            <Banner tone="warning" title="SPBU terkunci sementara">
              Coba lagi dalam {formatLockedUntil(lockedUntil, now)} (pukul{' '}
              {formatDateTimeId(lockedUntil)}).
            </Banner>
          )}

          {notice && (
            <Banner tone={notice.tone} title={notice.title}>
              {notice.body}
            </Banner>
          )}

          <div className="field">
            <label className="field__label" htmlFor="staff-name">
              Nama petugas <span className="req" aria-hidden="true">*</span>
            </label>
            <input
              id="staff-name"
              className={fieldErrors.staffName ? 'input input--error' : 'input'}
              value={staffName}
              onChange={(event) => {
                setStaffName(event.target.value)
                setFieldErrors((prev) => ({ ...prev, staffName: undefined }))
              }}
              placeholder="Nama Anda pada shift ini"
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.staffName)}
              aria-describedby={fieldErrors.staffName ? 'staff-name-error' : undefined}
            />
            {fieldErrors.staffName && (
              <p className="field__error" id="staff-name-error">
                {fieldErrors.staffName}
              </p>
            )}
          </div>

          <div>
            <div className="flex-between">
              <h2 className="section-title">Indikator Stok BBM</h2>
              <div className="preset-actions">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => applyPreset('tersedia')}
                  disabled={saving || isLocked}
                >
                  Tandai semua tersedia
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => applyPreset('kosong')}
                  disabled={saving || isLocked}
                >
                  Semua kosong
                </button>
              </div>
            </div>

            <p className="level-hint">
              Tersedia &ge; {LEVEL_TERSEDIA_MIN}% &middot; Terbatas {LEVEL_KOSONG_MAX + 1}–{LEVEL_TERSEDIA_MIN - 1}% &middot; Kosong &le; {LEVEL_KOSONG_MAX}%
            </p>

            {fieldErrors.items && (
              <p className="field__error" role="alert">
                {fieldErrors.items}
              </p>
            )}

            <div className="mt-4" style={{ display: 'grid', gap: '12px' }}>
              {FUEL_TYPES.map((fuel) => (
                <LevelInput
                  key={fuel.key}
                  fuelLabel={fuel.label}
                  value={levels[fuel.key]}
                  onChange={(value) => updateLevel(fuel.key, value)}
                  disabled={saving || isLocked}
                />
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field__label" id="queue-level-label">
              Kondisi Antrean di SPBU
            </span>
            <div
              className="status-selector__options"
              role="radiogroup"
              aria-labelledby="queue-level-label"
            >
              {[...SELECTABLE_QUEUE_LEVELS, 'unknown' as const].map((level) => {
                const checked = queueLevel === level
                const labelText =
                  level === 'unknown'
                    ? 'Tidak dicantumkan'
                    : QUEUE_LABELS[level].replace('Antrean ', '')
                return (
                  <label
                    key={level}
                    className={[
                      'status-option',
                      level === 'lancar'
                        ? 'status-option--tersedia'
                        : level === 'sedang'
                          ? 'status-option--terbatas'
                          : level === 'padat'
                            ? 'status-option--kosong'
                            : 'status-option--none',
                      checked ? 'status-option--checked' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <input
                      type="radio"
                      name="queue-level"
                      value={level}
                      checked={checked}
                      disabled={saving || isLocked}
                      onChange={() => setQueueLevel(level)}
                    />
                    <span>{labelText}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="staff-note">
              Catatan untuk pengendara (opsional)
            </label>
            <div className="quick-chips" aria-label="Pilihan catatan cepat">
              {QUICK_NOTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="filter-chip"
                  onClick={() => applyNotePreset(preset)}
                  disabled={saving || isLocked}
                >
                  {preset}
                </button>
              ))}
            </div>
            <textarea
              id="staff-note"
              className={fieldErrors.note ? 'textarea input--error' : 'textarea'}
              value={note}
              onChange={(event) => {
                setNote(event.target.value.slice(0, NOTE_MAX_LENGTH))
                setFieldErrors((prev) => ({ ...prev, note: undefined }))
              }}
              placeholder="Contoh: Antrean ±10 menit, Dexlite baru datang."
              maxLength={NOTE_MAX_LENGTH}
              aria-invalid={Boolean(fieldErrors.note)}
            />
            <div className="textarea-meta">
              <span>Tampil ke publik.</span>
              <span>
                {note.length}/{NOTE_MAX_LENGTH}
              </span>
            </div>
            {fieldErrors.note && <p className="field__error">{fieldErrors.note}</p>}
          </div>

          <div className="stock-editor__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onSignOut}
              disabled={saving}
            >
              Ganti SPBU
            </button>
            <button
              type="submit"
              className="btn btn--primary btn--save"
              disabled={saving || isLocked}
            >
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </form>

        <aside className="editor-aside">
          <StaffConsole station={station} preview={preview} mode={mode} />

          {mode === 'staff' && (
            <div className="staff-subcard">
              <div className="flex-between">
                <span className="staff-subcard__title">
                  <KeyIcon width={16} height={16} />
                  Keamanan PIN SPBU
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setShowPinForm((prev) => !prev)
                    setPinNotice(null)
                  }}
                  aria-expanded={showPinForm}
                >
                  {showPinForm ? 'Tutup' : 'Ganti PIN'}
                </button>
              </div>

              {showPinForm && (
                <form className="form" onSubmit={handleChangePin} noValidate>
                  {pinNotice && (
                    <Banner tone={pinNotice.tone} title={pinNotice.title}>
                      {pinNotice.body}
                    </Banner>
                  )}
                  <div className="form-row form-row--two">
                    <PinInput
                      value={newPin}
                      onChange={setNewPin}
                      label="PIN baru (4 digit)"
                      disabled={changingPin}
                    />
                    <PinInput
                      value={confirmPin}
                      onChange={setConfirmPin}
                      label="Ulangi PIN baru"
                      disabled={changingPin}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn--ghost"
                    disabled={changingPin || newPin.length !== 4 || confirmPin.length !== 4}
                  >
                    {changingPin ? 'Menyimpan PIN…' : 'Simpan PIN Baru'}
                  </button>
                </form>
              )}
            </div>
          )}

          {history.length > 0 && (
            <div className="staff-subcard">
              <h2 className="staff-subcard__title">
                <HistoryIcon width={16} height={16} />
                Riwayat Pembaruan SPBU Ini
              </h2>
              <ul className="history-list">
                {history.map((entry) => (
                  <li className="history-item" key={entry.id}>
                    <div className="history-item__top">
                      <span className="mono history-item__time">
                        {relativeTimeId(entry.created_at, now)} ({formatDateTimeId(entry.created_at)})
                      </span>
                    </div>
                    <div className="history-item__changes">
                      {entry.changes.map((change) => (
                        <span className="history-change" key={`${entry.id}-${change.fuel_type}`}>
                          <span>{fuelLabel(change.fuel_type)}:</span>
                          <StatusPill status={change.status} />
                        </span>
                      ))}
                    </div>
                    {entry.note && <p className="history-item__note">“{entry.note}”</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
