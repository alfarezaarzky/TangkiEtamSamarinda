import { ClockIcon } from './icons'

export function VerificationBadge() {
  return (
    <span className="badge badge--pending">
      <ClockIcon className="badge__icon" width={16} height={16} />
      Menunggu verifikasi admin
    </span>
  )
}
