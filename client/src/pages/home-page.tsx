import type { ReactNode } from 'react'
import { PageShell } from '../components/ui/page-shell'
import { pageTitleClass } from '../components/ui/styles'

export function HomePage({ login }: { login: ReactNode }) {
  return (
    <PageShell header={(
      <>
        <span className="mb-3 block text-lg leading-none text-accent" aria-hidden="true">✦</span>
        <h1 className={pageTitleClass} translate="no">OpenAdvent</h1>
        <p className="mx-auto mt-4 max-w-136 font-display text-lg leading-[1.55] text-text-on-dark">
          Create and share Advent calendars with friends and family.
        </p>
        <div className="mt-6">{login}</div>
      </>
    )} />
  )
}
