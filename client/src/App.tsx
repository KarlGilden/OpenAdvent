import { ClerkProvider, useAuth } from '@clerk/react'
import type { ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router'
import { AccountControls } from './components/account-controls'
import { AdventCreationForm } from './components/advent-creation-form'
import { LoginButton } from './components/login-button'
import { SharedAdventCalendar } from './components/shared-advent-calendar'
import { Notice } from './components/ui/notice'
import { PageShell } from './components/ui/page-shell'
import { focusRing, pageTitleClass } from './components/ui/styles'
import { CalendarEditPage } from './pages/calendar-edit-page'
import { DashboardPage } from './pages/dashboard-page'
import { HomePage } from './pages/home-page'
import { JoinPage } from './pages/join-page'
import { SessionQueryProvider } from './providers/SessionQueryProvider'

interface ReturnLocation {
  pathname: string
  search: string
  hash: string
}

function AuthLoading() {
  return <PageShell header={null}><Notice role="status">Loading sign-in…</Notice></PageShell>
}

function PublicHome() {
  const { isLoaded, isSignedIn } = useAuth()
  const { state } = useLocation()
  const returnTo = (state as { returnTo?: ReturnLocation } | null)?.returnTo
  const destination = returnTo && /^\/advent(?:\/|$)/i.test(returnTo.pathname) ? returnTo : null
  if (!isLoaded) return <AuthLoading />
  if (isSignedIn) return <Navigate to={destination ?? '/advent'} replace />
  return <HomePage login={<LoginButton
    destination={destination ? destination.pathname + destination.search : '/advent'}
    invitationHash={destination?.hash}
  />} />
}

function ProtectedPage({ title, children }: { title: string; children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (!isLoaded) return <AuthLoading />
  if (!isSignedIn) {
    return <Navigate to="/" replace state={{ returnTo: { pathname, search, hash } }} />
  }

  return (
    <PageShell header={(
      <>
        <Link to="/advent" className={`text-accent underline ${focusRing}`}>OpenAdvent</Link>
        <h1 className={pageTitleClass}>{title}</h1>
        <AccountControls />
      </>
    )}>
      {children}
    </PageShell>
  )
}

function CalendarRoute({ edit = false }: { edit?: boolean }) {
  const { adventId } = useParams<'adventId'>()
  if (!adventId) return <Navigate to="/advent" replace />

  return (
    <ProtectedPage title={edit ? 'Edit calendar' : 'Advent calendar'}>
      {edit
        ? <CalendarEditPage key={adventId} adventId={adventId} />
        : <SharedAdventCalendar key={adventId} adventId={adventId} />}
    </ProtectedPage>
  )
}

function NotFoundPage() {
  const { isLoaded, isSignedIn } = useAuth()
  if (!isLoaded) return <AuthLoading />
  if (!isSignedIn) return <Navigate to="/" replace />

  return (
    <PageShell header={(
      <>
        <h1 className={pageTitleClass}>Page not found</h1>
        <Link to="/" className={`text-accent underline ${focusRing}`}>Go to OpenAdvent</Link>
      </>
    )} />
  )
}

export function App() {
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim()
  if (!publishableKey) {
    const unavailable = <p className="text-text-on-dark" role="status">Sign-in is unavailable.</p>
    return (
      <Routes>
        <Route path="/" element={<HomePage login={unavailable} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      <SessionQueryProvider>
        <Routes>
          <Route path="/" element={<PublicHome />} />
          <Route path="/advent" element={<ProtectedPage title="My calendars"><DashboardPage /></ProtectedPage>} />
          <Route path="/advent/new" element={<ProtectedPage title="Create calendar"><AdventCreationForm /></ProtectedPage>} />
          <Route path="/advent/join" element={<ProtectedPage title="Join calendar"><JoinPage /></ProtectedPage>} />
          <Route path="/advent/:adventId" element={<CalendarRoute />} />
          <Route path="/advent/:adventId/edit" element={<CalendarRoute edit />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </SessionQueryProvider>
    </ClerkProvider>
  )
}
