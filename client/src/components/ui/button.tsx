import type { ComponentPropsWithRef } from 'react'
import { Link } from 'react-router'
import { focusRing } from './styles'

const buttonClass = `inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-border bg-primary-strong px-4 py-2 text-text-on-dark no-underline disabled:cursor-not-allowed disabled:opacity-65 ${focusRing}`

export function Button({ className, type = 'button', ...props }: ComponentPropsWithRef<'button'>) {
  return <button {...props} type={type} className={className ? `${buttonClass} ${className}` : buttonClass} />
}

export function ButtonLink({ className, ...props }: ComponentPropsWithRef<typeof Link>) {
  return <Link {...props} className={className ? `${buttonClass} ${className}` : buttonClass} />
}
