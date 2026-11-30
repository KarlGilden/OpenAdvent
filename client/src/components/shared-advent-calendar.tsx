import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { useOpenDoor } from '../api/mutations/useOpenDoor'
import { useCalendar } from '../api/queries/useCalendar'
import { ApiError } from '../api/useFetch'
import { ADVENT_DAYS, type AdventDay } from '../domain/advent'
import { useLocalCalendarDate } from '../hooks/useLocalCalendarDate'
import { AdventCalendarGrid, type AdventErrors } from './advent-calendar-grid'
import { Button } from './ui/button'
import { Notice } from './ui/notice'
import { focusRing, pageTitleClass, panelClass } from './ui/styles'

interface SharedAdventProps {
  adventId: string
}

export function SharedAdventCalendar({ adventId }: SharedAdventProps) {
  const { timeZone, dateKey } = useLocalCalendarDate()
  const { data: calendar, error, isFetching, refetch } = useCalendar(adventId, timeZone, dateKey)
  const { mutateAsync: saveDoor } = useOpenDoor(adventId, timeZone)
  const pending = useRef(new Set<AdventDay>())
  const [openingDays, setOpeningDays] = useState<AdventDay[]>([])
  const [revealedDays, setRevealedDays] = useState<AdventDay[]>([])
  const [errors, setErrors] = useState<AdventErrors>({})
  const inaccessible = error instanceof ApiError && [401, 403, 404].includes(error.status)

  if (inaccessible) {
    return <Notice role="alert">This calendar is unavailable.</Notice>
  }

  const retryNotice = error ? (
    <section className={panelClass}>
      <p className="mb-4" role="alert">
        {calendar ? 'Could not refresh this calendar.' : 'Could not load this calendar.'}
      </p>
      <Button disabled={isFetching} onClick={() => void refetch()}>
        {isFetching ? 'Loading…' : 'Try again'}
      </Button>
    </section>
  ) : null

  if (!calendar) {
    return retryNotice ?? <Notice role="status">Loading your calendar…</Notice>
  }

  const available = new Map(calendar.days.map((door) => [door.day, door]))
  const openedAdvents = ADVENT_DAYS.filter((day) =>
    available.has(day) && (available.get(day)?.openedAt != null || revealedDays.includes(day)),
  )
  const revealedContent = Object.fromEntries(revealedDays.flatMap((day) => {
    const door = available.get(day)
    return door ? [[day, door.content.trim() ? door.content : 'This door is empty.']] : []
  }))

  async function openDoor(day: AdventDay) {
    const door = available.get(day)
    if (!door || pending.current.has(day) || revealedDays.includes(day)) return
    setErrors((current) => ({ ...current, [day]: undefined }))
    if (door.openedAt) {
      setRevealedDays((current) => [...current, day])
      return
    }

    pending.current.add(day)
    setOpeningDays((current) => [...current, day])
    try {
      await saveDoor(day)
      setRevealedDays((current) => [...current, day])
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Could not open this door. Try again.'
      setErrors((current) => ({ ...current, [day]: message }))
    } finally {
      pending.current.delete(day)
      setOpeningDays((current) => current.filter((openingDay) => openingDay !== day))
    }
  }

  return (
    <>
      <header className="mx-auto mb-8 max-w-240 text-center">
        <h1 id="calendar-title" className={pageTitleClass}>{calendar.name}</h1>
        {calendar.isAdmin && (
          <Link to={`/advent/${encodeURIComponent(calendar.id)}/edit`}
            className={`mt-2 inline-flex min-h-11 items-center gap-2 rounded-input px-2 text-sm text-accent hover:underline ${focusRing}`}>
            <span aria-hidden="true">✎</span> Edit calendar
          </Link>
        )}
        {calendar.isAdmin && (
          <Link to={`/advent/${encodeURIComponent(calendar.id)}/settings`}
            className={`mt-2 inline-flex min-h-11 items-center rounded-input px-2 text-sm text-accent hover:underline ${focusRing}`}>
            Calendar settings
          </Link>
        )}
      </header>
      {retryNotice}
      <AdventCalendarGrid
        days={ADVENT_DAYS}
        openedAdvents={openedAdvents}
        loadingAdvents={openingDays}
        revealedContent={revealedContent}
        errors={errors}
        isDoorLocked={(day) => !available.has(day)}
        onOpenAdvent={openDoor}
      />
    </>
  )
}
