import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'

interface DoorFieldProps extends Omit<ComponentPropsWithoutRef<'textarea'>, 'className' | 'rows' | 'id' | 'children'> {
  day: number
  locked?: boolean
  error?: string
  children?: ReactNode
}

export function DoorField({ day, locked = false, error, children, 'aria-describedby': description, ...props }: DoorFieldProps) {
  const id = useId()
  const tone = locked ? 'bg-surface-muted' : 'bg-surface hover:bg-surface-muted/70'
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className={`flex aspect-square min-h-0 min-w-0 flex-col p-2.5 focus-within:inset-ring-2 focus-within:inset-ring-primary/55 sm:p-3 ${tone}`}>
      <label htmlFor={id} className="shrink-0 font-display text-lg leading-none font-bold text-primary-strong tabular-nums">
        <span className="sr-only">Day </span>{day}
      </label>
      <textarea {...props} id={id} rows={1} aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={errorId ? [description, errorId].filter(Boolean).join(' ') : description}
        className="mt-1.5 min-h-0 w-full flex-1 resize-none bg-transparent text-sm leading-snug text-text outline-none" />
      {error && <p id={errorId} className="max-h-9 shrink-0 overflow-y-auto text-xs text-error" role="alert">{error}</p>}
      {children}
    </div>
  )
}
