import { useCalendar } from '../api/queries/useCalendar'
import { ButtonLink } from '../components/ui/button'
import { Notice } from '../components/ui/notice'
import { panelClass } from '../components/ui/styles'
import { useLocalCalendarDate } from '../hooks/useLocalCalendarDate'

export function CalendarEditPage({ adventId }: { adventId: string }) {
  const { timeZone, dateKey } = useLocalCalendarDate()
  const { data: calendar, error } = useCalendar(adventId, timeZone, dateKey)

  if (error) return <Notice role="alert">Could not load this calendar.</Notice>
  if (!calendar) return <Notice role="status">Checking calendar access…</Notice>
  if (!calendar.isAdmin) return <Notice role="alert">Only the calendar owner can edit this calendar.</Notice>

  return (
    <section className={panelClass}>
      <h2 className="mb-2 font-display text-lg font-bold">{calendar.name} ({calendar.year})</h2>
      <p className="mb-4">Calendar editing is currently unavailable.</p>
      <ButtonLink to={`/advent/${encodeURIComponent(adventId)}`}>Back to calendar</ButtonLink>
    </section>
  )
}
