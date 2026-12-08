import { WarningIcon } from './icons'

export function StaleBadge() {
  return (
    <span className="badge badge--stale">
      <WarningIcon className="badge__icon" width={16} height={16} />
      Perlu verifikasi ulang
    </span>
  )
}
