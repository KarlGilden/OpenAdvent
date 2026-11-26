import { useRef, useState, type FormEvent } from 'react'
import { useRenameCalendar } from '../api/mutations/useRenameCalendar'
import { useUpdateDoor } from '../api/mutations/useUpdateDoor'
import { useCalendars } from '../api/queries/useCalendars'
import { useEditorDays } from '../api/queries/useEditorDays'
import type { EditorDay, MemberCalendar } from '../api/types'
import { ApiError } from '../api/useFetch'
import { Button, ButtonLink } from '../components/ui/button'
import { InputField, TextareaField } from '../components/ui/form-field'
import { Notice } from '../components/ui/notice'
import { panelClass } from '../components/ui/styles'
import { useLocalCalendarDate } from '../hooks/useLocalCalendarDate'

export function CalendarEditPage({ adventId }: { adventId: string }) {
  const { data: calendars, error, isFetching, refetch } = useCalendars()
  const calendar = calendars?.find(({ id }) => id === adventId)

  if (!calendars && error) {
    return (
      <section className={panelClass}>
        <p className="mb-4" role="alert">Could not check calendar access.</p>
        <Button disabled={isFetching} onClick={() => void refetch()}>Try again</Button>
      </section>
    )
  }
  if (!calendars) return <Notice role="status">Checking calendar access…</Notice>
  if (!calendar) return <Notice role="alert">This calendar is unavailable.</Notice>
  if (!calendar.isAdmin) return <Notice role="alert">Only the calendar owner can edit this calendar.</Notice>

  return <CalendarEditor calendar={calendar} />
}

function CalendarEditor({ calendar }: { calendar: MemberCalendar }) {
  const { timeZone, dateKey } = useLocalCalendarDate()
  const { data: days, error, isFetching, isPlaceholderData, refetch } = useEditorDays(calendar.id, timeZone, dateKey)
  const accessDenied = error instanceof ApiError && [401, 403, 404].includes(error.status)

  if (accessDenied) return <Notice role="alert">This calendar editor is unavailable.</Notice>

  return (
    <>
      <div className="flex justify-center">
        <ButtonLink to={`/advent/${encodeURIComponent(calendar.id)}`}>Back to calendar</ButtonLink>
      </div>
      <CalendarNameForm calendar={calendar} />
      <section className={panelClass} aria-labelledby="door-content-title">
        <h2 id="door-content-title" className="mb-2 font-display text-lg font-bold text-primary-strong">Door content</h2>
        <p className="mb-4">Save each door separately. Past doors are read-only.</p>
        {error ? (
          <div className="mb-4">
            <p className="mb-2" role="alert">Could not load the latest door content.</p>
            <Button disabled={isFetching} onClick={() => void refetch()}>Try again</Button>
          </div>
        ) : (!days || isPlaceholderData) && <p className="mb-4" role="status">Checking which doors can be edited…</p>}
        {days && (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4" role="list">
            {days.map((door) => (
              <li key={door.day}>
                <DoorForm adventId={calendar.id} door={door} timeZone={timeZone} dateKey={dateKey}
                  permissionsPending={isPlaceholderData || Boolean(error)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

function CalendarNameForm({ calendar }: { calendar: MemberCalendar }) {
  const rename = useRenameCalendar(calendar.id)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const submitting = useRef(false)
  const name = draft ?? calendar.name

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (submitting.current || trimmed === calendar.name) return
    if (!trimmed || trimmed.includes('\0')) {
      setError('Enter a valid calendar name.')
      return
    }

    submitting.current = true
    setError('')
    try {
      await rename.mutateAsync(trimmed)
      setDraft(null)
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Could not save the calendar name. Try again.')
    } finally {
      submitting.current = false
    }
  }

  return (
    <form className={panelClass} onSubmit={saveName}>
      <h2 className="mb-4 font-display text-lg font-bold text-primary-strong">Calendar details</h2>
      <p className="mb-4"><strong>Year</strong> {calendar.year}</p>
      <InputField label="Calendar name" name="name" value={name} required readOnly={rename.isPending} error={error}
        onChange={(event) => {
          setDraft(event.currentTarget.value)
          setError('')
          rename.reset()
        }} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={rename.isPending || name.trim() === calendar.name} aria-busy={rename.isPending}>
          {rename.isPending ? 'Saving…' : 'Save name'}
        </Button>
        {rename.isSuccess && <p role="status">Name saved.</p>}
      </div>
    </form>
  )
}

function DoorForm({
  adventId, door, timeZone, dateKey, permissionsPending,
}: {
  adventId: string
  door: EditorDay
  timeZone: string
  dateKey: string
  permissionsPending: boolean
}) {
  const update = useUpdateDoor(adventId, timeZone)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [expiredScope, setExpiredScope] = useState<string | null>(null)
  const submitting = useRef(false)
  const scope = `${timeZone}/${dateKey}`
  const locked = !door.isEditable || expiredScope === scope
  const content = locked ? door.content : draft ?? door.content

  async function saveDoor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked || permissionsPending || submitting.current || content === door.content) return
    if (content.includes('\0')) {
      setError('Enter valid plain text for this door.')
      return
    }

    submitting.current = true
    setError('')
    try {
      await update.mutateAsync({ day: door.day, content })
      setDraft(null)
    } catch (error) {
      if (error instanceof ApiError && error.code === 'PAST_DAY') {
        setExpiredScope(scope)
        setDraft(null)
      } else {
        setError(error instanceof ApiError ? error.message : 'Could not save this door. Try again.')
      }
    } finally {
      submitting.current = false
    }
  }

  return (
    <form className="h-full rounded-panel border border-field-border/30 bg-surface-muted p-3" onSubmit={saveDoor}>
      <TextareaField label={`Day ${door.day}`} name={`day-${door.day}`} value={content} rows={3}
        readOnly={locked || permissionsPending || update.isPending} error={locked ? undefined : error}
        onChange={(event) => {
          setDraft(event.currentTarget.value)
          setError('')
          setExpiredScope(null)
          update.reset()
        }} />
      {locked ? (
        <p className="mt-2 text-sm text-primary-strong" role="status">
          {expiredScope || (draft !== null && draft !== door.content)
            ? 'The date passed before your changes could be saved.'
            : 'Past door · Read-only'}
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={permissionsPending || update.isPending || content === door.content}
            aria-label={update.isPending ? `Saving day ${door.day}` : `Save day ${door.day}`} aria-busy={update.isPending}>
            {update.isPending ? 'Saving…' : 'Save door'}
          </Button>
          {update.isSuccess && <p className="text-sm" role="status">Door saved.</p>}
        </div>
      )}
    </form>
  )
}
