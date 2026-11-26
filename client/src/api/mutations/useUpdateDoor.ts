import { useAuth } from '@clerk/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../queryKeys'
import { ApiError, useFetch } from '../useFetch'
import type { CalendarView, DoorContent, EditorDay } from '../types'

export function useUpdateDoor(adventId: string, timeZone: string) {
  const { sessionId = null } = useAuth()
  const client = useQueryClient()
  const request = useFetch()

  return useMutation({
    mutationFn: ({ day, content }: DoorContent) => request<DoorContent>({
      path: `/api/advent/${encodeURIComponent(adventId)}/days/${day}`,
      method: 'PATCH',
      body: { content, timeZone },
    }),
    onSuccess: async ({ day, content }) => {
      client.setQueriesData<EditorDay[]>({ queryKey: queryKeys.editor(sessionId, adventId) }, (doors) =>
        doors?.map((door) => door.day === day ? { ...door, content } : door),
      )
      client.setQueriesData<CalendarView>({ queryKey: queryKeys.calendar(sessionId, adventId) }, (calendar) =>
        calendar ? {
          ...calendar,
          days: calendar.days.map((door) => door.day === day ? { ...door, content } : door),
        } : undefined,
      )
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.editor(sessionId, adventId) }),
        client.invalidateQueries({ queryKey: queryKeys.calendar(sessionId, adventId) }),
      ])
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'PAST_DAY') {
        void client.invalidateQueries({ queryKey: queryKeys.editor(sessionId, adventId) })
      }
    },
  })
}
