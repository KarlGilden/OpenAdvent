import { useAuth } from '@clerk/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../queryKeys'
import { ApiError, useFetch } from '../useFetch'

export function useOpenDoor(adventId: string, timeZone: string) {
  const { sessionId = null } = useAuth()
  const client = useQueryClient()
  const request = useFetch()

  return useMutation({
    mutationFn: (day: number) => request({
      path: `/api/advent/${encodeURIComponent(adventId)}/days/${day}/open`,
      method: 'POST',
      body: { timeZone },
    }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.calendar(sessionId, adventId) })
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'DOOR_LOCKED') {
        return client.invalidateQueries({ queryKey: queryKeys.calendar(sessionId, adventId) })
      }
    },
  })
}
