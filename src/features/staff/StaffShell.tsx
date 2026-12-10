import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AmbientDecorations } from '../../components/AmbientDecorations'
import { ArrowLeftIcon, CheckIcon } from '../../components/icons'
import { useRealtime } from '../../hooks/useRealtime'
import type { AuthUser } from '../../lib/backend/types'
import '../../styles/staff.css'

export type StaffStep = 'login' | 'picker' | 'pin' | 'editor'

const STEPS: Array<{ key: StaffStep; label: string }> = [
  { key: 'login', label: 'Masuk' },
  { key: 'picker', label: 'Pilih SPBU' },
  { key: 'pin', label: 'Verifikasi PIN' },
  { key: 'editor', label: 'Perbarui Stok' },
]

/** Kerangka konsol petugas: bilah atas, indikator langkah, dan kanvas panel. */
export function StaffShell({
  step = 'login',
  user,
  onLogout,
  children,
}: {
  step?: StaffStep
  user?: AuthUser
  onLogout?: () => void
  children: ReactNode
}) {
  useRealtime()
  const activeIndex = STEPS.findIndex((s) => s.key === step)

  return (
    <div className="sc">
      <AmbientDecorations />
      <header className="sc__bar">
        <Link to="/petugas" className="sc__brand">
          <img src="/logo-tangki-etam.png" alt="" />
          <span>
            <b>Tangki Etam</b>
            <em>Konsol Petugas</em>
          </span>
        </Link>
        <span className="sc__role">PETUGAS</span>
        {user && (
          <span className="sc__user" title={user.email}>
            {user.name}
          </span>
        )}
        <Link to="/" className="sc__home">
          <ArrowLeftIcon width={16} height={16} />
          Beranda publik
        </Link>
      </header>

      {activeIndex >= 0 && (
        <nav className="sc__steps" aria-label="Langkah panel petugas">
          {STEPS.map((s, i) => (
            <span key={s.key}>
              {i > 0 && (
                <span className="sc__step-sep" aria-hidden="true">
                  &rsaquo;
                </span>
              )}
              <span
                className={[
                  'sc__step',
                  i === activeIndex ? 'sc__step--active' : '',
                  i < activeIndex ? 'sc__step--done' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-current={i === activeIndex ? 'step' : undefined}
              >
                <span className="sc__step-n" aria-hidden="true">
                  {i < activeIndex ? <CheckIcon width={13} height={13} /> : i + 1}
                </span>
                {s.label}
              </span>
            </span>
          ))}
          {onLogout && (
            <button type="button" className="sc__out" onClick={onLogout}>
              Ganti akun
            </button>
          )}
        </nav>
      )}

      <main
        className={step === 'login' ? 'sc__main sc__main--auth' : 'sc__main'}
      >
        {children}
      </main>
    </div>
  )
}
