import { useState, type ChangeEvent } from 'react'
import { AccountControls } from './components/account-controls'
import { AdventCalendarGrid } from './components/advent-calendar-grid'
import { Notice } from './components/ui/notice'
import { PageShell } from './components/ui/page-shell'
import { calendarFrameClass, focusRing, pageTitleClass } from './components/ui/styles'
import {
  CALENDARS,
  DEFAULT_CALENDAR_TYPE,
  findCalendar,
  isCalendarType,
  type CalendarType,
} from './content/calendar-registry'
import { useCalendarController } from './controllers/use-calendar-controller'
import type { AdventDay } from './domain/advent'
import type { OpenedAdventStore } from './services/interfaces/advent-store'
import type { AdventService } from './services/interfaces/advent-service'

function createDemoOpenedAdventStore(): OpenedAdventStore {
  const opened = new Set<AdventDay>()
  return {
    async loadOpenedAdvents() {
      return [...opened]
    },
    async markAdventOpened(day) {
      opened.add(day)
    },
  }
}

export interface AppProps {
  readonly adventService?: AdventService
  readonly openedAdventStore?: OpenedAdventStore
  readonly today?: Date
}

interface CalendarExperienceProps {
  readonly adventService: AdventService
  readonly openedAdventStore: OpenedAdventStore
  readonly today: Date
}

function CalendarExperience({
  adventService,
  openedAdventStore,
  today,
}: CalendarExperienceProps) {
  const calendar = useCalendarController(adventService, openedAdventStore)

  return (
    <>
      {calendar.isInitializing ? (
        <section
          className={`${calendarFrameClass} grid min-h-80 place-content-center text-center`}
          id="calendar"
          aria-labelledby="calendar-loading-title"
          aria-live="polite"
        >
          <span className="mb-3 grid place-items-center text-lg text-primary" aria-hidden="true">
            ✦
          </span>
          <h2 id="calendar-loading-title" className="mb-3 text-balance font-display text-[clamp(1.75rem,4vw,2.75rem)] font-bold text-primary-strong">
            Preparing Your Calendar…
          </h2>
          <p>Gathering the doors you have already opened.</p>
        </section>
      ) : (
        <>
          {calendar.initializationError ? (
            <Notice variant="banner" role="alert" title="Progress Couldn’t Be Restored">
              You can still open every door. Check this browser’s storage
              settings and refresh to restore saved progress.
            </Notice>
          ) : null}

          {calendar.persistenceError ? (
            <Notice variant="banner" role="status" title="Door Opened, Progress Not Saved">
              The surprise is ready, but this browser may forget the door
              after a refresh. Check its storage settings before continuing.
            </Notice>
          ) : null}

          <AdventCalendarGrid
            days={calendar.days}
            openedAdvents={calendar.openedAdvents}
            loadingAdvents={calendar.loadingAdvents}
            revealedContent={calendar.revealedContent}
            errors={calendar.adventErrors}
            today={today}
            onOpenAdvent={calendar.openAdvent}
          />
        </>
      )}
    </>
  )
}

export function App({
  adventService,
  openedAdventStore,
  today = new Date(),
}: AppProps = {}) {
  const [selectedCalendarType, setSelectedCalendarType] =
    useState<CalendarType>(DEFAULT_CALENDAR_TYPE)
  const selectedCalendar = findCalendar(selectedCalendarType)
  const [demoStores] = useState(() => new Map(
    CALENDARS.map(({ type }) => [type, createDemoOpenedAdventStore()]),
  ))
  const selectedStore = openedAdventStore ?? demoStores.get(selectedCalendarType)!

  function selectCalendar(event: ChangeEvent<HTMLSelectElement>) {
    const nextCalendarType = event.currentTarget.value

    if (isCalendarType(nextCalendarType)) {
      setSelectedCalendarType(nextCalendarType)
    }
  }

  return (
    <PageShell
      skipLink={
        <a className={`fixed top-3 left-3 z-20 translate-y-[calc(-100%-2rem)] rounded-sm bg-accent px-4 py-3 font-bold text-primary-strong
          transition-transform duration-(--duration-fast) ease-standard focus-visible:translate-y-0 motion-reduce:transition-none ${focusRing}`}
          href="#calendar">
          Skip to Calendar
        </a>
      }
      header={(
        <>
          <span className="mb-3 block text-lg leading-none text-accent" aria-hidden="true">✦</span>
          <h1 className={pageTitleClass} translate="no">OpenAdvent</h1>
          <p className="mx-auto max-w-136 font-display text-lg leading-[1.55] text-text-on-dark">
            Twenty-five little moments, waiting behind the doors.
          </p>
          <AccountControls />
        </>
      )}
    >
      <div className="mx-auto mb-[clamp(2rem,5vw,3rem)] flex w-fit max-w-full items-center gap-3 text-text-on-dark
        max-[32rem]:grid max-[32rem]:justify-items-center">
        <label className="font-bold" htmlFor="calendar-type">Choose your calendar</label>
        <span className="relative inline-grid min-w-40 items-center">
          <select
            id="calendar-type"
            value={selectedCalendarType}
            onChange={selectCalendar}
            className={`w-full cursor-pointer appearance-none rounded-sm border-2 border-accent bg-surface py-3 pr-10 pl-4 font-bold
              text-primary-strong shadow-picker ${focusRing}`}
          >
            {CALENDARS.map((calendar) => (
              <option key={calendar.type} value={calendar.type}>
                {calendar.name}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 text-lg leading-none text-primary-strong" aria-hidden="true">⌄</span>
        </span>
      </div>

      <CalendarExperience
        key={selectedCalendarType}
        adventService={adventService ?? selectedCalendar.service}
        openedAdventStore={selectedStore}
        today={today}
      />
    </PageShell>
  )
}
