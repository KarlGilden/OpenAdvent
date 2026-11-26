import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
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
      <button type="button" ref={trigger} aria-label={label} aria-expanded={isOpen} aria-controls={menuId}
        className={`group grid size-11 cursor-pointer justify-items-center rounded-input pt-1.5 ${focusRing}`}
        onClick={() => setIsOpen((open) => !open)}>
        <span className="grid h-5 w-7 place-items-center rounded-[2px] leading-none text-primary-strong
          group-hover:bg-surface-muted group-aria-expanded:bg-surface-muted" aria-hidden="true">⋯</span>
      </button>
      <ul id={menuId} hidden={!isOpen}
        className="absolute end-0 z-10 min-w-28 list-none rounded-input border border-border bg-surface p-1 shadow-card">
        {actions.map(({ label, href }) => (
          <li key={href}>
            <Link to={href} className={`block rounded-[2px] px-3 py-2 font-bold text-primary-strong hover:bg-surface-muted ${focusRing}`}
              onClick={() => setIsOpen(false)}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
