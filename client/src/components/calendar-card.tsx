import { Link } from 'react-router'
import { ADVENT_DAYS } from '../domain/advent'
import { ActionMenu, type ActionLink } from './ui/action-menu'
import { focusRing } from './ui/styles'

interface CalendarCardProps {
  href: string
  name: string
  year: number
  actions?: readonly ActionLink[]
}

export function CalendarCard({ href, name, year, actions }: CalendarCardProps) {
  return (
    <li className="relative min-w-0">
      <Link to={href} className={`group block rounded-input text-center text-text-on-dark ${focusRing}`}>
        <div className="rounded-input border border-primary-strong bg-surface px-2 pb-2 shadow-card group-hover:border-accent" aria-hidden="true">
          <div className="flex h-7 items-center justify-center gap-5">
            <span className="h-2 w-1 rounded-[1px] bg-primary" />
            <span className="h-2 w-1 rounded-[1px] bg-primary" />
          </div>
          <div className="grid grid-cols-5 gap-1">
            {ADVENT_DAYS.map((day) => (
              <span key={day}
                className="aspect-[5/3] rounded-[2px] bg-primary bg-(image:--background-image-door-front)" />
            ))}
          </div>
        </div>
        <span className="mt-2 block px-1 font-display text-base font-bold wrap-anywhere group-hover:underline">
          {name}
        </span>
        <span className="mt-0.5 block text-xs text-accent tabular-nums">{year}</span>
      </Link>
      {actions?.length ? (
        <div className="absolute top-0 end-0">
          <ActionMenu label={`Actions for ${name}`} actions={actions} />
        </div>
      ) : null}
    </li>
  )
}
