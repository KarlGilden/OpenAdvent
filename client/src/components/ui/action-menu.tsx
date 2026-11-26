import { useId, useRef, useState } from 'react'
import { Button } from './button'
import { focusRing } from './styles'

export interface ActionLink {
  label: string
  href: string
}

export function ActionMenu({ label, actions }: { label: string; actions: readonly ActionLink[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  return (
    <div
      className="relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return
        event.stopPropagation()
        setIsOpen(false)
        trigger.current?.focus()
      }}
    >
      <Button ref={trigger} aria-label={label} aria-expanded={isOpen} aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}>
        <span aria-hidden="true">⋯</span>
      </Button>
      <ul id={menuId} hidden={!isOpen}
        className="absolute end-0 z-10 mt-1 min-w-28 list-none rounded-panel border border-solid border-border bg-surface p-1 shadow-card">
        {actions.map(({ label, href }) => (
          <li key={href}>
            <a href={href} className={`block rounded-sm px-3 py-2 font-bold text-primary-strong hover:bg-surface-muted ${focusRing}`}
              onClick={() => setIsOpen(false)}>{label}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
