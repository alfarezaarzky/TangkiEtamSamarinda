import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  text?: string
  action?: ReactNode
}

export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="state-block">
      <p className="state-block__title">{title}</p>
      {text && <p className="state-block__text">{text}</p>}
      {action}
    </div>
  )
}
