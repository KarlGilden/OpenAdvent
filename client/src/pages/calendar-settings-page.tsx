import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { CalendarSummary } from '../api/types'
import { ApiError, useFetch } from '../api/useFetch'
import { Button } from '../components/ui/button'
import { InputField } from '../components/ui/form-field'
import { Notice } from '../components/ui/notice'
import { panelClass } from '../components/ui/styles'

function isAccessError(error: unknown) {
  return error instanceof ApiError && [401, 403, 404].includes(error.status)
}

export function CalendarSettingsPage({ adventId }: { adventId: string }) {
  const request = useFetch()
  const path = `/api/advent/${encodeURIComponent(adventId)}`
  const settings = useQuery({
    queryKey: ['calendar-settings', adventId],
    queryFn: ({ signal }) => request<CalendarSummary>({ path: `${path}/settings`, method: 'GET', signal }),
  })
  const invitation = useMutation({
    mutationFn: () => request<{ inviteUrl: string }>({ path: `${path}/invitations`, method: 'POST' }),
  })
  const [copyStatus, setCopyStatus] = useState('')

  if (isAccessError(settings.error) || isAccessError(invitation.error)) {
    return <Notice role="alert">Calendar settings are unavailable.</Notice>
  }
  if (settings.isError) {
    return (
      <section className={panelClass}>
        <p className="mb-4" role="alert">Could not load calendar settings.</p>
        <Button disabled={settings.isFetching} onClick={() => void settings.refetch()}>Try again</Button>
      </section>
    )
  }
  if (!settings.data) return <Notice role="status">Loading calendar settings…</Notice>

  const shareUrl = invitation.data && new URL(invitation.data.inviteUrl, window.location.origin).href

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopyStatus('Share link copied.')
    } catch {
      setCopyStatus('Select and copy the share link above.')
    }
  }

  return (
    <section className={panelClass} aria-labelledby="calendar-settings-title">
      <h1 id="calendar-settings-title" className="font-display text-2xl font-bold text-primary-strong">
        Calendar settings
      </h1>
      <p className="mt-1 wrap-anywhere">{settings.data.name} ({settings.data.year})</p>
      <div className="mt-6 border-t border-primary/20 pt-5">
        <h2 className="font-display text-lg font-bold text-primary-strong">Share your calendar</h2>
        <p className="mb-4 mt-2">
          Anyone with the link can sign in and join. Generating a new link replaces the previous one.
          People who already joined keep access.
        </p>
        {shareUrl ? (
          <>
            <InputField label="Share link" value={shareUrl} readOnly onFocus={(event) => event.currentTarget.select()} />
            <Button className="mt-4" onClick={() => void copyLink(shareUrl)}>Copy share link</Button>
            <p className="mt-2" role="status">{copyStatus || 'Share link is ready.'}</p>
          </>
        ) : (
          <Button disabled={invitation.isPending} onClick={() => invitation.mutate()}>
            {invitation.isPending ? 'Generating…' : 'Generate share link'}
          </Button>
        )}
        {invitation.isError ? <p className="mt-2" role="alert">Could not generate a share link. Try again.</p> : null}
      </div>
    </section>
  )
}
