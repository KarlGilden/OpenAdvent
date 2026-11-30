import { Link } from 'react-router'
import { focusRing } from './styles'

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} aria-label={label} title={label}
      className={`grid size-11 place-items-center rounded-input text-2xl leading-none text-accent hover:bg-surface/8 ${focusRing}`}>
      <span aria-hidden="true">←</span>
    </Link>
  )
}
