import { QUEUE_LABELS, type QueueLevel } from '../lib/constants'

interface QueueBadgeProps {
  level: QueueLevel
}

export function QueueBadge({ level }: QueueBadgeProps) {
  if (level === 'unknown') return null

  return (
    <span className={`queue-badge queue-badge--${level}`}>
      <span className="queue-badge__dot" aria-hidden="true" />
      {QUEUE_LABELS[level]}
    </span>
  )
}
