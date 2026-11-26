import {
  ClerkProvider,
  Show,
  SignInButton,
  SignOutButton,
  SignUpButton,
  UserButton,
} from '@clerk/react'
import type { ReactNode } from 'react'
import { useCurrentUser } from '../api/queries/useCurrentUser'
import { SessionQueryProvider } from '../providers/SessionQueryProvider'
import { Button, ButtonLink } from './ui/button'

function SignedInAccount() {
  return (
    <>
      <UserButton />
      <AccountProfile />
      <ButtonLink href="/advent">My calendars</ButtonLink>
      <ButtonLink href="/advent/new">Create an Advent</ButtonLink>
      <SignOutButton redirectUrl="/">
        <Button>Sign out</Button>
      </SignOutButton>
    </>
  )
}

function AccountProfile() {
  const { data: profile, isError } = useCurrentUser()

  return (
    <div className="grid min-w-0 text-start text-sm text-text-on-dark wrap-anywhere" role="status">
      {isError ? (
        'Could not load your profile.'
      ) : profile ? (
        <>
          <strong>{profile.name}</strong>
          <span>{profile.email}</span>
        </>
      ) : (
        'Loading your profile…'
      )}
    </div>
  )
}

export function AccountControls({ children }: { children?: ReactNode } = {}) {
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim()

  if (!publishableKey) {
    return children ? <p>Sign-in is unavailable.</p> : null
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      <SessionQueryProvider>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button>Log in</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button>Create account</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <SignedInAccount />
          </Show>
        </div>
        {children}
      </SessionQueryProvider>
    </ClerkProvider>
  )
}
