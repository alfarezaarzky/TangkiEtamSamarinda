import type { ReactNode } from 'react'
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, WarningIcon } from './icons'

export type BannerTone = 'success' | 'error' | 'warning' | 'info'

interface BannerProps {
  tone: BannerTone
  title?: string
  children?: ReactNode
  live?: boolean
}

const icons = {
  success: CheckCircleIcon,
  error: AlertCircleIcon,
  warning: WarningIcon,
  info: InfoIcon,
}

export function Banner({ tone, title, children, live = true }: BannerProps) {
  const Icon = icons[tone]
  return (
    <div
      className={`banner banner--${tone}`}
      role={live ? (tone === 'error' ? 'alert' : 'status') : undefined}
      aria-live={live ? (tone === 'error' ? 'assertive' : 'polite') : undefined}
    >
      <span className="banner__icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="banner__body">
        {title && <p className="banner__title">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  )
}
