import type { ReactNode } from 'react'

interface PageShellProps {
  header?: ReactNode
  navigation?: ReactNode
  children?: ReactNode
  skipLink?: ReactNode
}

export function PageShell({ header, navigation, children, skipLink }: PageShellProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-(image:--background-image-snow) bg-size-[4.5rem_4.5rem,5.5rem_5.5rem]
      pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(clamp(2rem,6vw,4rem),env(safe-area-inset-bottom))]
      pr-[max(1.5rem,env(safe-area-inset-right))] pl-[max(1.5rem,env(safe-area-inset-left))]
      max-[32rem]:pt-[max(1rem,env(safe-area-inset-top))] max-[32rem]:pb-[max(1rem,env(safe-area-inset-bottom))]
      max-[32rem]:pr-[max(1rem,env(safe-area-inset-right))] max-[32rem]:pl-[max(1rem,env(safe-area-inset-left))]">
      {skipLink}
      {navigation}
      <main className="mx-auto mt-7 w-full max-w-280 sm:mt-10">
        {header && <header className="mx-auto mb-6 max-w-192 text-center">{header}</header>}
        {children}
      </main>
    </div>
  )
}
