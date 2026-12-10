import { useMemo, useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Banner } from '../../components/Banner'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { EmptyState } from '../../components/EmptyState'
import { InfoSwiper } from '../../components/InfoSwiper'
import { SearchInput } from '../../components/SearchInput'
import { PageLoading } from '../../components/Skeleton'
import {
  LockIcon,
  PlusIcon,
  PumpIcon,
  ShieldIcon,
  TrashIcon,
} from '../../components/icons'
import { useNow } from '../../hooks/useNow'
import { getBackend } from '../../lib/backend'
import '../../styles/staff.css'
import type { AdminStation, AuthUser, Station } from '../../lib/backend/types'
import { PIN_PATTERN } from '../../lib/constants'
import { ADMIN_INFO_SLIDES } from '../../lib/infoSlides'
import { stationKeys } from '../../lib/queryKeys'
import { formatDateTimeId, oldestAgeLabel } from '../../lib/time'
import { onlyDigits, validateLogin, type LoginFieldErrors } from '../../lib/validation'
import { EditStationForm } from './EditStationForm'
import { RegisterStation } from '../staff/RegisterStation'
import { StockEditor } from '../staff/StockEditor'

type AdminFilter = 'all' | 'pending' | 'verified' | 'locked' | 'inactive'

type AdminView =
  | { kind: 'list' }
  | { kind: 'register' }
  | { kind: 'edit'; station: Station }
  | { kind: 'edit-data'; station: Station }

export function AdminPage() {
  const queryClient = useQueryClient()
  const now = useNow(30_000)

  const [user, setUser] = useState<AuthUser | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authFieldErrors, setAuthFieldErrors] = useState<LoginFieldErrors>({})
  const [signingIn, setSigningIn] = useState(false)

  const [view, setView] = useState<AdminView>({ kind: 'list' })
  const [filter, setFilter] = useState<AdminFilter>('all')
  const [query, setQuery] = useState('')
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [resetTargetId, setResetTargetId] = useState<string | null>(null)
  const [resetPinValue, setResetPinValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<AdminStation | null>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setAuthError(null)
    const errors = validateLogin({ email, password })
    setAuthFieldErrors(errors)
    if (errors.email || errors.password) return
    setSigningIn(true)
    try {
      const account = await getBackend().login({ email, password })
      if (!account) {
        setAuthError('Email atau kata sandi salah.')
        return
      }
      if (account.role !== 'admin') {
        setAuthError('Akun ini bukan admin. Masuk lewat panel petugas.')
        return
      }
      setUser(account)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Gagal masuk.')
    } finally {
      setSigningIn(false)
    }
  }

  async function handleLogout() {
    await getBackend().logout()
    setUser(null)
    setView({ kind: 'list' })
    setConfirmLogout(false)
  }

  const { data: stations = [], isPending, isError, refetch } = useQuery({
    queryKey: stationKeys.admin(),
    queryFn: () => getBackend().listAdminStations(),
    enabled: Boolean(user),
  })

  const counts = useMemo(() => {
    let pending = 0
    let verified = 0
    let locked = 0
    let inactive = 0

    for (const s of stations) {
      if (!s.is_active) inactive += 1
      if (s.verification_status === 'pending') pending += 1
      else verified += 1
      if (s.locked_until && new Date(s.locked_until).getTime() > now) locked += 1
    }

    return { total: stations.length, pending, verified, locked, inactive }
  }, [stations, now])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return stations.filter((station) => {
      if (filter === 'pending' && station.verification_status !== 'pending') return false
      if (filter === 'verified' && station.verification_status !== 'verified') return false
      if (filter === 'inactive' && station.is_active) return false
      if (
        filter === 'locked' &&
        !(station.locked_until && new Date(station.locked_until).getTime() > now)
      ) {
        return false
      }
      if (term) {
        const hay = `${station.name} ${station.address} ${station.code ?? ''} ${station.district ?? ''}`.toLowerCase()
        if (!hay.includes(term)) return false
      }
      return true
    })
  }, [stations, filter, query, now])

  async function runAction(fn: () => Promise<void>, successMsg: string) {
    setActionError(null)
    setActionMessage(null)
    try {
      await fn()
      setActionMessage(successMsg)
      await queryClient.invalidateQueries({ queryKey: stationKeys.all })
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Operasi gagal.'
      setActionError(
        msg === 'FORBIDDEN'
          ? 'Akun ini tidak memiliki peran admin.'
          : `Gagal menjalankan aksi: ${msg}`,
      )
    }
  }

  async function handleResetPinSubmit(event: FormEvent, station: AdminStation) {
    event.preventDefault()
    if (!PIN_PATTERN.test(resetPinValue)) {
      setActionError('PIN baru harus 4 digit angka.')
      return
    }
    await runAction(
      () => getBackend().adminResetPin(station.id, resetPinValue),
      `PIN untuk ${station.name} berhasil direset dan kunci dibuka.`,
    )
    setResetTargetId(null)
    setResetPinValue('')
  }

  async function handleDeleteStation() {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    await runAction(
      () => getBackend().adminDeleteStation(target.id),
      `${target.name} beserta riwayatnya telah dihapus.`,
    )
  }

  if (!user) {
    return (
      <div className="auth-center">
        <div className="staff-panel staff-panel--auth">
          <span className="city-pill">Panel Admin</span>
          <h1 className="staff-panel__title">Masuk Panel Admin</h1>
        <p className="staff-panel__desc">Akses penuh: kelola semua SPBU dan datanya.</p>

        {authError && (
          <Banner tone="error" title="Gagal masuk">
            {authError}
          </Banner>
        )}

        <form className="form" onSubmit={handleLogin} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="admin-email">
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              className={authFieldErrors.email ? 'input input--error' : 'input'}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setAuthFieldErrors((prev) => ({ ...prev, email: undefined }))
              }}
              autoComplete="email"
              aria-invalid={Boolean(authFieldErrors.email)}
              aria-describedby={
                authFieldErrors.email ? 'admin-email-error' : undefined
              }
              required
            />
            {authFieldErrors.email && (
              <p className="field__error" id="admin-email-error">
                {authFieldErrors.email}
              </p>
            )}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="admin-password">
              Kata Sandi
            </label>
            <input
              id="admin-password"
              type="password"
              className={authFieldErrors.password ? 'input input--error' : 'input'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setAuthFieldErrors((prev) => ({ ...prev, password: undefined }))
              }}
              autoComplete="current-password"
              aria-invalid={Boolean(authFieldErrors.password)}
              aria-describedby={
                authFieldErrors.password ? 'admin-password-error' : undefined
              }
              required
            />
            {authFieldErrors.password && (
              <p className="field__error" id="admin-password-error">
                {authFieldErrors.password}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="btn btn--primary btn--block"
            disabled={signingIn}
          >
            {signingIn ? 'Memproses…' : 'Masuk Admin'}
          </button>
        </form>
        </div>
      </div>
    )
  }

  if (view.kind === 'register') {
    return (
      <section aria-labelledby="admin-title" className="admin-layout">
        <RegisterStation
          onRegistered={async (station) => {
            // SPBU yang didaftarkan admin langsung terverifikasi (akses penuh).
            await getBackend().adminSetVerification(station.id, 'verified')
            const fresh = await getBackend().getStation(station.id)
            await queryClient.invalidateQueries({ queryKey: stationKeys.all })
            setActionMessage(`${station.name} terdaftar dan terverifikasi.`)
            setView({ kind: 'edit', station: fresh ?? station })
          }}
          onBack={() => setView({ kind: 'list' })}
        />
      </section>
    )
  }

  if (view.kind === 'edit' && view.station) {
    return (
      <section aria-labelledby="admin-title" className="admin-layout">
        <StockEditor
          station={view.station}
          mode="admin"
          staffName={user.name}
          onSignOut={() => setView({ kind: 'list' })}
        />
      </section>
    )
  }

  if (view.kind === 'edit-data' && view.station) {
    return (
      <section aria-labelledby="admin-title" className="admin-layout">
        <EditStationForm
          station={view.station}
          onDone={(message) => {
            setActionMessage(message)
            setView({ kind: 'list' })
          }}
          onBack={() => setView({ kind: 'list' })}
        />
      </section>
    )
  }

  return (
    <>
    <section aria-labelledby="admin-title" className="admin-layout">
      <div className="page-intro__head">
        <div>
          <span className="city-pill">
            <ShieldIcon width={13} height={13} />
            Moderasi &amp; Verifikasi SPBU
          </span>
          <h1 id="admin-title" className="page-title">
            Panel Admin Tangki Etam
          </h1>
          <p className="page-subtitle">
            Kelola semua SPBU: verifikasi, aktif/nonaktif, PIN, stok, dan pendaftaran baru.
          </p>
        </div>

        <div className="admin-user">
          <span className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            {user.name} · {user.email}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setConfirmLogout(true)}
          >
            Keluar
          </button>
        </div>
      </div>

      <div className="admin-summary" aria-label="Ringkasan data SPBU">
        <div className="admin-summary__card admin-summary__card--accent">
          <span>Total SPBU</span>
          <strong>{counts.total}</strong>
          <small>Terdaftar di Samarinda</small>
        </div>
        <div className="admin-summary__card">
          <span>Terverifikasi</span>
          <strong>{counts.verified}</strong>
          <small>Tampil di papan publik</small>
        </div>
        <div className="admin-summary__card admin-summary__card--warn">
          <span>Menunggu verifikasi</span>
          <strong>{counts.pending}</strong>
          <small>Perlu ditinjau admin</small>
        </div>
        <div className="admin-summary__card">
          <span>PIN terkunci</span>
          <strong>{counts.locked}</strong>
          <small>Buka kunci bila perlu</small>
        </div>
      </div>

      <InfoSwiper
        slides={ADMIN_INFO_SLIDES}
        label="Panduan admin"
        className="admin-swiper"
      />

      {actionMessage && (
        <Banner tone="success" title="Berhasil">
          {actionMessage}
        </Banner>
      )}

      {actionError && (
        <Banner tone="error" title="Terjadi kendala">
          {actionError}
        </Banner>
      )}

      <div className="board-toolbar__chips">
        {(
          [
            ['all', `Semua (${counts.total})`],
            ['pending', `Menunggu Verifikasi (${counts.pending})`],
            ['verified', `Terverifikasi (${counts.verified})`],
            ['locked', `PIN Terkunci (${counts.locked})`],
            ['inactive', `Nonaktif (${counts.inactive})`],
          ] as Array<[AdminFilter, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={filter === key ? 'filter-chip filter-chip--active' : 'filter-chip'}
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className="filter-chip"
          onClick={() => setView({ kind: 'register' })}
        >
          <PlusIcon width={14} height={14} />
          Tambah SPBU
        </button>
      </div>

      <SearchInput
        value={query}
        onChange={setQuery}
        label="Cari SPBU di panel admin"
        placeholder="Nama, kode 64.751, kecamatan, atau alamat"
      />

      {isPending ? (
        <PageLoading label="Memuat data admin…" />
      ) : isError ? (
        <EmptyState
          title="Gagal memuat daftar admin"
          text="Pastikan akun memiliki peran admin dan koneksi stabil."
          action={
            <button type="button" className="btn btn--primary" onClick={() => void refetch()}>
              Coba lagi
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada SPBU pada filter ini"
          text="Coba ubah tab status atau kata kunci pencarian."
        />
      ) : (
        <div className="admin-list">
          {filtered.map((station, index) => {
            const isPinLocked = Boolean(
              station.locked_until && new Date(station.locked_until).getTime() > now,
            )
            return (
              <article
                className="admin-card"
                key={station.id}
                style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
              >
                <div className="admin-card__head">
                  <div>
                    <h2 className="station-card__name">{station.name}</h2>
                    <p className="station-card__address">
                      {station.code ? `No. ${station.code} · ` : ''}
                      {station.district ? `Kec. ${station.district} · ` : ''}
                      {station.address}
                    </p>
                  </div>

                  <div className="admin-card__badges">
                    <span
                      className={
                        station.verification_status === 'verified'
                          ? 'status-pill status-pill--tersedia'
                          : 'status-pill status-pill--terbatas'
                      }
                    >
                      {station.verification_status === 'verified'
                        ? 'Terverifikasi'
                        : 'Pending'}
                    </span>
                    {!station.is_active && (
                      <span className="status-pill status-pill--kosong">Nonaktif</span>
                    )}
                    {isPinLocked && (
                      <span className="status-pill status-pill--kosong">
                        PIN Terkunci ({formatDateTimeId(station.locked_until)})
                      </span>
                    )}
                  </div>
                </div>

                <p className="station-card__age">
                  Pembaruan terlama {oldestAgeLabel(station, now)} &middot; Percobaan gagal:{' '}
                  {station.failed_attempts}
                </p>

                <div className="admin-card__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => setView({ kind: 'edit', station })}
                  >
                    <PumpIcon width={14} height={14} />
                    Perbarui stok
                  </button>

                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => setView({ kind: 'edit-data', station })}
                  >
                    <LockIcon width={14} height={14} />
                    Ubah Data
                  </button>

                  {station.verification_status === 'pending' ? (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() =>
                        void runAction(
                          () => getBackend().adminSetVerification(station.id, 'verified'),
                          `${station.name} telah diverifikasi.`,
                        )
                      }
                    >
                      Verifikasi SPBU
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() =>
                        void runAction(
                          () => getBackend().adminSetVerification(station.id, 'pending'),
                          `${station.name} dikembalikan ke status pending.`,
                        )
                      }
                    >
                      Jadikan Pending
                    </button>
                  )}

                  <button
                    type="button"
                    className={station.is_active ? 'btn btn--danger btn--sm' : 'btn btn--ghost btn--sm'}
                    onClick={() =>
                      void runAction(
                        () => getBackend().adminSetActive(station.id, !station.is_active),
                        station.is_active
                          ? `${station.name} dinonaktifkan dari papan publik.`
                          : `${station.name} diaktifkan kembali.`,
                      )
                    }
                  >
                    {station.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>

                  {(isPinLocked || station.failed_attempts > 0) && (
                    <button
                      type="button"
                      className="btn btn--accent btn--sm"
                      onClick={() =>
                        void runAction(
                          () => getBackend().adminUnlockPin(station.id),
                          `Kunci PIN untuk ${station.name} telah dibuka.`,
                        )
                      }
                    >
                      Buka Kunci PIN
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      setResetTargetId((prev) => (prev === station.id ? null : station.id))
                      setResetPinValue('')
                    }}
                  >
                    Reset PIN
                  </button>

                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => setDeleteTarget(station)}
                  >
                    <TrashIcon width={14} height={14} />
                    Hapus
                  </button>
                </div>

                {resetTargetId === station.id && (
                  <form
                    className="admin-reset-form"
                    onSubmit={(e) => void handleResetPinSubmit(e, station)}
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      className="input"
                      style={{ maxWidth: 150 }}
                      placeholder="PIN 4 digit"
                      aria-label={`PIN baru untuk ${station.name}`}
                      value={resetPinValue}
                      onChange={(e) => setResetPinValue(onlyDigits(e.target.value, 4))}
                    />
                    <button type="submit" className="btn btn--primary btn--sm">
                      Simpan PIN
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setResetTargetId(null)}
                    >
                      Batal
                    </button>
                  </form>
                )}
              </article>
            )
          })}
        </div>
      )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        eyebrow="Hapus SPBU"
        title="Hapus SPBU ini secara permanen?"
        description={
          deleteTarget
            ? `Hapus ${deleteTarget.name} beserta riwayat dan PIN-nya? Tindakan ini tidak dapat dibatalkan.`
            : undefined
        }
        confirmLabel="Ya, hapus permanen"
        cancelLabel="Batal"
        tone="danger"
        onConfirm={() => void handleDeleteStation()}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmLogout}
        eyebrow="Keluar akun"
        title="Keluar dari panel admin?"
        description="Sesi admin akan berakhir dan Anda harus masuk kembali untuk mengelola SPBU."
        confirmLabel="Ya, keluar"
        cancelLabel="Tetap di sini"
        tone="danger"
        onConfirm={() => void handleLogout()}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  )
}
