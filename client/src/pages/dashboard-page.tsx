import { useCalendars } from '../api/queries/useCalendars'
import { CalendarCard } from '../components/calendar-card'
import { Button, ButtonLink } from '../components/ui/button'
import { Notice } from '../components/ui/notice'
import { panelClass } from '../components/ui/styles'

export function DashboardPage() {
  const { data: calendars, isError, isFetching, refetch } = useCalendars()

  return (
    <>
      <div className="text-center">
        <ButtonLink to="/advent/new">Create calendar</ButtonLink>
      </div>
      {isError && !calendars ? (
        <section className={panelClass}>
          <p className="mb-4" role="alert">Could not load your calendars.</p>
          <Button disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Loading…' : 'Try again'}
          </Button>
        </section>
      ) : !calendars ? (
        <Notice role="status">Loading your calendars…</Notice>
      ) : calendars.length ? (
        <ul className="mx-auto mt-8 grid w-full max-w-240 grid-cols-[repeat(auto-fit,minmax(0,10.5rem))] justify-center gap-x-4 gap-y-6"
          role="list" aria-label="Your calendars">
          {calendars.map(({ id, name, year, isAdmin }) => {
            const href = `/advent/${encodeURIComponent(id)}`
            return (
              <CalendarCard key={id} href={href} name={name} year={year}
                actions={isAdmin ? [
                  { label: 'Edit', href: `${href}/edit` },
                  { label: 'Settings', href: `${href}/settings` },
                ] : undefined} />
            )
          })}
        </ul>
      ) : (
        <Notice>Calendars you create or join will appear here.</Notice>
      )}
    </>
  )
}
