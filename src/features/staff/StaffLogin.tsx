import { useState, type FormEvent } from 'react'
import { Banner } from '../../components/Banner'
import { KeyIcon, PumpIcon } from '../../components/icons'
import { getBackend, isMockMode } from '../../lib/backend'
import type { AuthUser } from '../../lib/backend/types'
import { validateLogin, type LoginFieldErrors } from '../../lib/validation'

interface StaffLoginProps {
  onLogin: (user: AuthUser) => void
}

/** Gerbang login petugas: hanya petugas dengan SPBU tertugas yang bisa masuk. */
export function StaffLogin({ onLogin }: StaffLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [busy, setBusy] = useState(false)
  const mock = isMockMode()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    const errors = validateLogin({ email, password })
    setFieldErrors(errors)
    if (errors.email || errors.password) return

    setBusy(true)
    try {
      const user = await getBackend().login({ email, password })
      if (!user) {
        setError('Email atau kata sandi salah.')
        return
      }
      if (user.role !== 'staff') {
        setError('Akun ini bukan akun petugas. Gunakan panel admin untuk akses penuh.')
        return
      }
      onLogin(user)
    } catch {
      setError('Gagal masuk. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="staff-panel staff-panel--auth">
      <span className="city-pill">Konsol Petugas</span>
      <h1 className="staff-panel__title">Masuk Petugas</h1>
      <p className="staff-panel__desc">
        Petugas hanya dapat mengelola SPBU yang ditugaskan.
      </p>

      {mock && (
        <Banner tone="info" title="Demo akun petugas" live={false}>
          <strong>petugas@tangkietam.id</strong> / <strong>petugas123</strong>
        </Banner>
      )}

      {error && (
        <Banner tone="error" title="Gagal masuk">
          {error}
        </Banner>
      )}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="staff-email">
            Email Petugas
          </label>
          <input
            id="staff-email"
            type="email"
            className={fieldErrors.email ? 'input input--error' : 'input'}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setFieldErrors((prev) => ({ ...prev, email: undefined }))
            }}
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'staff-email-error' : undefined}
            required
          />
          {fieldErrors.email && (
            <p className="field__error" id="staff-email-error">
              {fieldErrors.email}
            </p>
          )}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="staff-password">
            Kata Sandi
          </label>
          <input
            id="staff-password"
            type="password"
            className={fieldErrors.password ? 'input input--error' : 'input'}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setFieldErrors((prev) => ({ ...prev, password: undefined }))
            }}
            autoComplete="current-password"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? 'staff-password-error' : undefined
            }
            required
          />
          {fieldErrors.password && (
            <p className="field__error" id="staff-password-error">
              {fieldErrors.password}
            </p>
          )}
        </div>
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Memproses…' : 'Masuk'}
        </button>
      </form>

      <p className="staff-panel__desc" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <PumpIcon width={14} height={14} /> SPBU baru didaftarkan lewat panel admin.
        <KeyIcon width={14} height={14} /> PIN SPBU tetap dipakai setelah memilih SPBU.
      </p>
    </div>
  )
}
