import { STATUS_LABELS, type FuelStatus } from '../lib/constants'

export function StatusPill({ status }: { status: FuelStatus }) {
  return (
    <span className={`status-pill status-pill--${status}`}>
      <span className="status-pill__dot" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  )
}
