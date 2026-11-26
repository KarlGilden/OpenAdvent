import { Show, useAuth } from '@clerk/react'
import { useEffect, useRef, useState } from 'react'
import { useJoinCalendar } from '../api/mutations/useJoinCalendar'
import { useCalendars } from '../api/queries/useCalendars'
import type { JoinedCalendar } from '../api/types'
import { ApiError } from '../api/useFetch'
import { AccountControls } from './account-controls'
import { AdventCreationForm } from './advent-creation-form'
import { CalendarCard } from './calendar-card'
import { SharedAdventCalendar } from './shared-advent-calendar'
import { Button } from './ui/button'
import { Notice } from './ui/notice'
import { PageShell } from './ui/page-shell'
import { focusRing, pageTitleClass, panelClass } from './ui/styles'

const pageTitles = {
  '/advent': 'My calendars',
  '/advent/new': 'Create an Advent',
  '/advent/join': 'Join an Advent',
}

type AdventPath = keyof typeof pageTitles

type AdventPageProps = { path: AdventPath; adventId?: never } | { path: '/advent/calendar'; adventId: string }

export function AdventPage(props: AdventPageProps) {
  return (
    <PageShell header={(
      <>
        <a href="/" className={`text-accent underline ${focusRing}`}>OpenAdvent</a>
        <h1 className={pageTitleClass}>{props.path === '/advent/calendar' ? 'Advent calendar' : pageTitles[props.path]}</h1>
      </>
    )}>
      <AccountControls>
        <Show when="signed-out">
          <Notice>
            {props.path === '/advent/join' ? 'Log in to accept this invitation.' : 'Log in to continue.'}
          </Notice>
        </Show>
        <Show when="signed-in">
          <SignedInPage {...props} />
        </Show>
      </AccountControls>
    </PageShell>
  )
}

function SignedInPage({ path, adventId }: AdventPageProps) {
  const { sessionId } = useAuth()
  if (!sessionId) return null

  if (path === '/advent/calendar') {
    return <SharedAdventCalendar key={adventId} adventId={adventId} />
  }
  if (path === '/advent/new') return <AdventCreationForm />
  if (path === '/advent/join') return <AdventJoin />
  return <AdventList />
}

function AdventList() {
  const { data: calendars, isError } = useCalendars()

  if (isError && !calendars) return <Notice role="alert">Could not load your calendars. Refresh to try again.</Notice>
  if (!calendars) return <Notice role="status">Loading your calendars…</Notice>
  if (!calendars.length) return <Notice>Calendars you create or join will appear here.</Notice>
  return (
    <ul className={panelClass} role="list">
      {calendars.map(({ id, name, year }) => (
        <CalendarCard key={id} href={`/advent/${encodeURIComponent(id)}`} name={name} year={year} />
      ))}
    </ul>
  )
}

function AdventJoin() {
  const invitation = window.location.hash.slice(1)
  const isValidInvitation = /^[A-Za-z0-9_-]{43}$/.test(invitation)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const { mutateAsync } = useJoinCalendar()
  const joinRequest = useRef<{ invitation: string; attempt: number; result: Promise<JoinedCalendar> } | null>(null)

  useEffect(() => {
    if (!isValidInvitation) return
    let active = true
    if (joinRequest.current?.invitation !== invitation || joinRequest.current.attempt !== attempt) {
      joinRequest.current = { invitation, attempt, result: mutateAsync(invitation) }
    }
    void joinRequest.current.result.then(
      ({ adventId }) => {
        if (active) window.location.replace(`/advent/${encodeURIComponent(adventId)}`)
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
  }, [attempt, invitation, isValidInvitation, mutateAsync])

  if (!isValidInvitation) {
    return <Notice role="alert">Open a valid invitation link to join an Advent.</Notice>
  }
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
