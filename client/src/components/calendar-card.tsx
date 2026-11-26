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
    <li className="flex justify-between gap-3 py-3 wrap-anywhere not-first:border-t not-first:border-border">
      <a href={href} className={`font-bold text-primary-strong underline ${focusRing}`}>{name}</a>
      <span>{year}</span>
      {actions?.length ? <ActionMenu label={`Actions for ${name}`} actions={actions} /> : null}
    </li>
  )
}
