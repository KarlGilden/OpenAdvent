import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useJoinCalendar } from '../api/mutations/useJoinCalendar'
import type { JoinedCalendar } from '../api/types'
import { ApiError } from '../api/useFetch'
import { clearPendingInvitation, getPendingInvitation, isInvitationToken } from '../auth/pendingInvitation'
import { Button } from '../components/ui/button'
import { Notice } from '../components/ui/notice'
import { panelClass } from '../components/ui/styles'

export function JoinPage() {
  const { hash } = useLocation()
  const invitation = hash ? hash.slice(1) : getPendingInvitation()
  if (!isInvitationToken(invitation)) {
    return <Notice role="alert">Open a valid invitation link to join an Advent.</Notice>
  }
  return <JoinInvitation key={invitation} invitation={invitation} />
}

function JoinInvitation({ invitation }: { invitation: string }) {
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const { mutateAsync } = useJoinCalendar()
  const joinRequest = useRef<{ attempt: number; result: Promise<JoinedCalendar> } | null>(null)

  useEffect(() => {
    let active = true
    if (joinRequest.current?.attempt !== attempt) {
      joinRequest.current = { attempt, result: mutateAsync(invitation) }
    }
    void joinRequest.current.result.then(
      ({ adventId }) => {
        if (!active) return
        clearPendingInvitation(invitation)
        void navigate(`/advent/${encodeURIComponent(adventId)}`, { replace: true })
      },
      (error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.code !== 'HTTP_ERROR') setError(error.message)
        else if (error instanceof ApiError && error.status === 404) setError('This invitation is unavailable.')
        else setError('Could not join this Advent.')
      },
    )
    return () => {
      active = false
    }
  }, [attempt, invitation, mutateAsync, navigate])

  return (
    <section className={panelClass} aria-label="Invitation">
      {error ? (
        <>
          <p className="mb-4" role="alert">{error}</p>
          <Button onClick={() => {
            setError('')
            setAttempt((current) => current + 1)
          }}>
            Try again
          </Button>
        </>
      ) : <p role="status">Joining calendar…</p>}
    </section>
  )
}
