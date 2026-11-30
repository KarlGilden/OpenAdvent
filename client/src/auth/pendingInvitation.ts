const pendingInvitationKey = 'openAdvent.pendingInvitation'

export function isInvitationToken(value: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(value)
}

export function keepInvitationForSignIn(hash: string) {
  const token = hash.slice(1)
  if (!isInvitationToken(token)) return

  try {
    window.sessionStorage.setItem(pendingInvitationKey, token)
  } catch {
    // The home route still holds the invitation for an in-page sign-in.
  }
}

export function getPendingInvitation() {
  try {
    return window.sessionStorage.getItem(pendingInvitationKey) ?? ''
  } catch {
    return ''
  }
}

export function clearPendingInvitation(token: string) {
  try {
    if (getPendingInvitation() === token) window.sessionStorage.removeItem(pendingInvitationKey)
  } catch {
    // A successful join should still navigate when storage is unavailable.
  }
}
