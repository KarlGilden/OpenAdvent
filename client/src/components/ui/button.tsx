import type { ComponentPropsWithRef } from 'react'
import { Link } from 'react-router'
import { focusRing } from './styles'

const buttonClass = `inline-flex cursor-pointer items-center justify-center rounded-input bg-primary text-sm leading-tight font-semibold text-text-on-dark no-underline transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${focusRing}`

export function Button({ className = '', compact = false, type = 'button', ...props }: ComponentPropsWithRef<'button'> & { compact?: boolean }) {
  const sizeClass = compact ? 'min-h-8 px-2.5' : 'min-h-11 px-4'
  return <button {...props} type={type} className={`${buttonClass} ${sizeClass} ${className}`} />
}

export function ButtonLink({ className = '', ...props }: ComponentPropsWithRef<typeof Link>) {
  return <Link {...props} className={`${buttonClass} min-h-11 px-4 ${className}`} />
}
