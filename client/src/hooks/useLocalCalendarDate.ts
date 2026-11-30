import { useEffect, useState } from 'react'

function readLocalCalendarDate(now: Date) {
  return {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dateKey: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`,
  }
}

export function useLocalCalendarDate() {
  const [localDate, setLocalDate] = useState(() => readLocalCalendarDate(new Date()))

  useEffect(() => {
    let timer: number

    function update() {
      window.clearTimeout(timer)
      const now = new Date()
      const next = readLocalCalendarDate(now)
      setLocalDate((current) => current.dateKey === next.dateKey && current.timeZone === next.timeZone
        ? current
        : next)

      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      // Check for device clock or time zone changes between midnight and focus events.
      timer = window.setTimeout(update, Math.min(midnight.getTime() - now.getTime(), 60_000))
    }

    update()
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return localDate
}
