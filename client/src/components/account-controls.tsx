import { SignOutButton } from '@clerk/react'
import { focusRing } from './ui/styles'

export function AccountControls() {
  return (
    <SignOutButton redirectUrl="/">
      <button type="button" className={`min-h-11 cursor-pointer rounded-input px-2 text-sm text-text-on-dark/80 hover:text-accent ${focusRing}`}>
        Sign out
      </button>
    </SignOutButton>
  )
}
