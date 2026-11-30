import { useId, type ReactNode } from 'react'
import { panelClass } from './styles'

interface NoticeProps {
  children: ReactNode
  role?: 'alert' | 'status'
  title?: string
  variant?: 'panel' | 'banner'
}

export function Notice({ children, role, title, variant = 'panel' }: NoticeProps) {
  const headingId = useId()
  if (variant === 'panel') return <p className={panelClass} role={role}>{children}</p>

  return (
    <aside className="mx-auto mb-4 w-full max-w-280 rounded-sm border-l-8 border-primary-strong bg-status px-6 py-4 text-text shadow-notice"
      role={role} aria-labelledby={title ? headingId : undefined}>
      {title && <h2 id={headingId} className="mb-1 text-balance font-display text-lg font-bold">{title}</h2>}
      <p className="max-w-248 leading-normal">{children}</p>
    </aside>
  )
}
