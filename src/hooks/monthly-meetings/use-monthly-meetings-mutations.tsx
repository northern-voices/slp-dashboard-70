import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useAuth } from '@/contexts/AuthContext'
import { useOrganization } from '@/contexts/OrganizationContext'
import {
  monthlyMeetingsApi,
  MonthlyMeeting,
  MonthlyMeetingPayload,
  StudentUpdate,
  type SaveStudentUpdateInput,
  type MonthlyMeetingFields,
} from '@/api/monthlymeetings'

type CreateMonthlyMeetingInput = MonthlyMeetingPayload
type UpdateMonthlyMeetingInput = Partial<MonthlyMeetingPayload>

// Type for student update operations
type AddStudentUpdateInput = {
  monthly_meeting_id: string
  student_id: string
  sessions_attended?: number | null
  meeting_notes?: string | null
}

type UpdateStudentUpdateInput = {
  sessions_attended?: number | null
  meeting_notes?: string | null
}

const meetingByIdKey = (meetingId: string) => ['monthly-meetings', 'by-id', meetingId]

// Autosaves retry quick network blips on their own (after about 1s, then 2s). Repeating a save
// is safe because it writes the same values again (an upsert, update or delete), so it can't
// create duplicates. While the browser is offline, TanStack pauses the save until it reconnects.
const AUTOSAVE_RETRY_COUNT = 2

const updateCachedMeeting = (
  queryClient: QueryClient,
  meetingId: string,
  update: (meeting: MonthlyMeeting) => MonthlyMeeting
) => {
  queryClient.setQueryData<MonthlyMeeting>(meetingByIdKey(meetingId), current =>
    current ? update(current) : current
  )
}

const invalidateMeetingLists = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({
    predicate: query => query.queryKey[0] === 'monthly-meetings' && query.queryKey[1] !== 'by-id',
  })
}

export const useCreateMonthlyMeeting = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { userProfile, currentOrganization } = useOrganization()

  return useMutation<MonthlyMeeting, Error, CreateMonthlyMeetingInput>({
    mutationFn: (data: CreateMonthlyMeetingInput) => monthlyMeetingsApi.createMonthlyMeeting(data),

    onSuccess: () => {
      // Invalidate and refetch all monthly meeting-related queries
      // Use exact matching for the main queries to ensure proper invalidation
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })

      // Also invalidate partial matches to catch any other variations
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings', 'by-school'],
      })
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings', 'by-student'],
      })

      // Force refetch of the main monthly meetings query to ensure immediate update
      queryClient.refetchQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })
    },

    onError: error => {
      console.error('Failed to create monthly meeting:', error)
    },
  })
}

export const useUpdateMonthlyMeeting = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { userProfile, currentOrganization } = useOrganization()

  return useMutation<
    MonthlyMeeting,
    Error,
    { id: string; data: Partial<UpdateMonthlyMeetingInput> }
  >({
    mutationFn: ({ id, data }) => monthlyMeetingsApi.updateMonthlyMeeting(id, data),

    onSuccess: () => {
      // Invalidate and refetch all monthly meeting-related queries
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })

      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })

      // Force refetch of the main monthly meetings query to ensure immediate update
      queryClient.refetchQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })
    },

    onError: error => {
      console.error('Failed to update monthly meeting:', error)
    },
  })
}

export const useDeleteMonthlyMeeting = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { userProfile, currentOrganization } = useOrganization()

  return useMutation<void, Error, string>({
    mutationFn: (id: string) => monthlyMeetingsApi.deleteMonthlyMeeting(id),

    onSuccess: () => {
      // Invalidate and refetch all monthly meeting-related queries
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })

      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })

      // Force refetch of the main monthly meetings query to ensure immediate update
      queryClient.refetchQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })
    },

    onError: error => {
      console.error('Failed to delete monthly meeting:', error)
    },
  })
}

export const useBulkDeleteMonthlyMeetings = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { userProfile, currentOrganization } = useOrganization()

  return useMutation<void, Error, { meetingIds: string[] }>({
    mutationFn: async ({ meetingIds }) => {
      // Delete meetings in parallel
      await Promise.all(meetingIds.map(id => monthlyMeetingsApi.deleteMonthlyMeeting(id)))
    },

    onSuccess: () => {
      // Invalidate and refetch all monthly meeting-related queries
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })

      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })

      // Force refetch of the main monthly meetings query to ensure immediate update
      queryClient.refetchQueries({
        queryKey: ['monthly-meetings', user?.id, userProfile?.role, currentOrganization?.id],
      })
    },

    onError: error => {
      console.error('Failed to delete monthly meetings:', error)
    },
  })
}

// Hooks for managing student updates
export const useAddStudentUpdate = () => {
  const queryClient = useQueryClient()

  return useMutation<StudentUpdate, Error, AddStudentUpdateInput>({
    mutationFn: data => monthlyMeetingsApi.addStudentUpdate(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })
    },

    onError: error => {
      console.error('Failed to add student update:', error)
    },
  })
}

export const useUpdateStudentUpdate = () => {
  const queryClient = useQueryClient()

  return useMutation<StudentUpdate, Error, { id: string; data: UpdateStudentUpdateInput }>({
    mutationFn: ({ id, data }) => monthlyMeetingsApi.updateStudentUpdate(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })
    },

    onError: error => {
      console.error('Failed to update student update:', error)
    },
  })
}

export const useDeleteStudentUpdate = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: id => monthlyMeetingsApi.deleteStudentUpdate(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['monthly-meetings'],
      })
    },

    onError: error => {
      console.error('Failed to delete student update:', error)
    },
  })
}

export const useSaveStudentUpdate = () => {
  const queryClient = useQueryClient()

  return useMutation<StudentUpdate | null, Error, SaveStudentUpdateInput>({
    mutationFn: input => monthlyMeetingsApi.saveStudentUpdate(input),

    retry: AUTOSAVE_RETRY_COUNT,

    onMutate: async input => {
      // Stop an in-flight refetch from landing after this save with older data
      await queryClient.cancelQueries({ queryKey: meetingByIdKey(input.monthly_meeting_id) })
    },

    onSuccess: (savedUpdate, input) => {
      updateCachedMeeting(queryClient, input.monthly_meeting_id, meeting => {
        const currentUpdates = meeting.student_updates ?? []

        if (!savedUpdate) {
          return {
            ...meeting,
            student_updates: currentUpdates.filter(
              update => update.student_id !== input.student_id
            ),
          }
        }

        const isAlreadyInMeeting = currentUpdates.some(
          update => update.student_id === input.student_id
        )

        if (!isAlreadyInMeeting) {
          return { ...meeting, student_updates: [...currentUpdates, savedUpdate] }
        }

        return {
          ...meeting,

          student_updates: currentUpdates.map(update =>
            update.student_id === input.student_id ? { ...update, ...savedUpdate } : update
          ),
        }
      })

      invalidateMeetingLists(queryClient)
    },

    onError: error => {
      console.error('Failed to save student update:', error)
    },
  })
}

export const useUpdateMeetingFields = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, { id: string; fields: Partial<MonthlyMeetingFields> }>({
    mutationFn: ({ id, fields }) => monthlyMeetingsApi.updateMeetingFields(id, fields),

    retry: AUTOSAVE_RETRY_COUNT,

    onMutate: async ({ id, fields }) => {
      await queryClient.cancelQueries({ queryKey: meetingByIdKey(id) })

      updateCachedMeeting(queryClient, id, meeting => ({ ...meeting, ...fields }))
    },

    onSuccess: () => {
      invalidateMeetingLists(queryClient)
    },

    onError: error => {
      console.error('Failed to save meeting fields:', error)
    },
  })
}
