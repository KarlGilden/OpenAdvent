import { SignOutButton, UserButton } from '@clerk/react'
import { useCurrentUser } from '../api/queries/useCurrentUser'
import { Button } from './ui/button'

export function AccountControls() {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
      <UserButton />
      <AccountProfile />
      <SignOutButton redirectUrl="/">
        <Button>Sign out</Button>
      </SignOutButton>
    </div>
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
