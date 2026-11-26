import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '../queryKeys'
import { useFetch } from '../useFetch'
import type { EditorDay } from '../types'

export function useEditorDays(adventId: string, timeZone: string, dateKey: string) {
  const { sessionId = null } = useAuth()
  const request = useFetch()

  return useQuery<EditorDay[]>({
    queryKey: queryKeys.editorDays(sessionId, adventId, timeZone, dateKey),
    enabled: Boolean(sessionId && adventId && timeZone && dateKey),
    placeholderData: (days, previousQuery) =>
      previousQuery?.queryKey[0] === sessionId && previousQuery.queryKey[2] === adventId ? days : undefined,
    queryFn: ({ signal }) => request<EditorDay[]>({
      path: `/api/advent/${encodeURIComponent(adventId)}/days?${new URLSearchParams({ timeZone })}`,
      method: 'GET',
      signal,
    }),
  })
}
