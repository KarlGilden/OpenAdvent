import { useClerk } from '@clerk/react'
import { keepInvitationForSignIn } from '../auth/pendingInvitation'
import { Button } from './ui/button'

export function LoginButton({ destination, invitationHash }: { destination: string; invitationHash?: string }) {
  const clerk = useClerk()

  return (
    <Button onClick={() => {
      if (invitationHash) keepInvitationForSignIn(invitationHash)
      clerk.openSignIn({ forceRedirectUrl: destination, signUpForceRedirectUrl: destination })
    }}>
      Log in
    </Button>
  )
}
