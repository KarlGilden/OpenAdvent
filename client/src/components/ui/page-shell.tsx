import type { ReactNode } from 'react'

interface PageShellProps {
  header: ReactNode
  children?: ReactNode
  skipLink?: ReactNode
}

export function PageShell({ header, children, skipLink }: PageShellProps) {
  return (
    <main className="min-h-screen overflow-x-hidden bg-(image:--background-image-snow) bg-size-[4.5rem_4.5rem,5.5rem_5.5rem]
      pt-[max(clamp(2rem,6vw,4rem),env(safe-area-inset-top))] pb-[max(clamp(2rem,6vw,4rem),env(safe-area-inset-bottom))]
      pr-[max(1.5rem,env(safe-area-inset-right))] pl-[max(1.5rem,env(safe-area-inset-left))]
      max-[32rem]:pt-[max(1rem,env(safe-area-inset-top))] max-[32rem]:pb-[max(1rem,env(safe-area-inset-bottom))]
      max-[32rem]:pr-[max(1rem,env(safe-area-inset-right))] max-[32rem]:pl-[max(1rem,env(safe-area-inset-left))]">
      {skipLink}
      <header className="relative mx-auto mb-6 w-full max-w-192 text-center max-[32rem]:mt-8">{header}</header>
      {children}
    </main>
  )
}
