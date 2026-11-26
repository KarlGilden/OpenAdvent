import type { ReactNode } from 'react'
import { PageShell } from '../components/ui/page-shell'
import { pageTitleClass } from '../components/ui/styles'

export function HomePage({ login }: { login: ReactNode }) {
  return (
    <PageShell header={(
      <>
        <span className="mb-3 block text-lg leading-none text-accent" aria-hidden="true">✦</span>
        <h1 className={pageTitleClass} translate="no">OpenAdvent</h1>
        <p className="mx-auto max-w-136 font-display text-lg leading-[1.55] text-text-on-dark">
          Create or join a shared Advent calendar and open a new door each day from December 1 to 25.
        </p>
        <div className="mt-6">{login}</div>
      </>
    )} />
  )
}
