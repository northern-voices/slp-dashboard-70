import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { compassProfilesApi } from '@/api/compassProfiles'
import { compassProfileKeys } from '@/hooks/compass/use-compass-profiles'
import type {
  CompassActionItem,
  CompassActionItemUpdate,
  CompassGoal,
  CompassGoalUpdate,
  CompassProfile,
  CompassProfileCreateInput,
  CompassProfileUpdate,
  CompassProfileWithItems,
} from '@/types/compass'

const updateCachedProfile = (
  queryClient: QueryClient,
  profileId: string,
  update: (profile: CompassProfileWithItems) => CompassProfileWithItems
) => {
  queryClient.setQueryData<CompassProfileWithItems>(compassProfileKeys.byId(profileId), current =>
    current ? update(current) : current
  )
}

const invalidateProfileLists = (
  queryClient: QueryClient,
  profile: Pick<CompassProfile, 'student_id' | 'school_id'>
) => {
  queryClient.invalidateQueries({ queryKey: compassProfileKeys.byStudent(profile.student_id) })
  queryClient.invalidateQueries({ queryKey: compassProfileKeys.bySchool(profile.school_id) })
}

export const useCreateCompassProfile = () => {
  const queryClient = useQueryClient()

  return useMutation<CompassProfileWithItems, Error, CompassProfileCreateInput>({
    mutationFn: input => compassProfilesApi.createProfile(input),
    onSuccess: profile => {
      queryClient.setQueryData(compassProfileKeys.byId(profile.id), profile)
      invalidateProfileLists(queryClient, profile)
    },
    onError: error => {
      console.error('Failed to create Compass profile:', error)
    },
  })
}

export const useUpdateCompassProfile = () => {
  const queryClient = useQueryClient()

  return useMutation<CompassProfile, Error, { id: string; patch: CompassProfileUpdate }>({
    mutationFn: ({ id, patch }) => compassProfilesApi.updateProfile(id, patch),

    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: compassProfileKeys.byId(id) })
      updateCachedProfile(queryClient, id, current => ({ ...current, ...patch }))
    },
    onSuccess: saved => {
      updateCachedProfile(queryClient, saved.id, current => ({
        ...current,
        updated_at: saved.updated_at,
      }))
      invalidateProfileLists(queryClient, saved)
    },
    onError: (error, { id }) => {
      console.error('Failed to save Compass profile:', error)

      queryClient.invalidateQueries({ queryKey: compassProfileKeys.byId(id) })
    },
  })
}

export const useDeleteCompassProfile = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: id => compassProfilesApi.deleteProfile(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: compassProfileKeys.byId(id) })
      queryClient.invalidateQueries({ queryKey: compassProfileKeys.all })
    },
    onError: error => {
      console.error('Failed to delete Compass profile:', error)
    },
  })
}

export const useAddCompassGoal = () => {
  const queryClient = useQueryClient()

  return useMutation<CompassGoal, Error, { profileId: string; sortOrder: number }>({
    mutationFn: ({ profileId, sortOrder }) => compassProfilesApi.addGoal(profileId, sortOrder),
    onSuccess: goal => {
      updateCachedProfile(queryClient, goal.profile_id, current => ({
        ...current,
        goals: [...current.goals, goal],
      }))
    },
    onError: error => {
      console.error('Failed to add Compass goal:', error)
    },
  })
}

export const useUpdateCompassGoal = () => {
  const queryClient = useQueryClient()

  return useMutation<
    CompassGoal,
    Error,
    { id: string; profileId: string; patch: CompassGoalUpdate }
  >({
    mutationFn: ({ id, patch }) => compassProfilesApi.updateGoal(id, patch),

    onMutate: async ({ id, profileId, patch }) => {
      await queryClient.cancelQueries({ queryKey: compassProfileKeys.byId(profileId) })
      updateCachedProfile(queryClient, profileId, current => ({
        ...current,
        goals: current.goals.map(goal => (goal.id === id ? { ...goal, ...patch } : goal)),
      }))
    },
    onSuccess: saved => {
      updateCachedProfile(queryClient, saved.profile_id, current => ({
        ...current,
        goals: current.goals.map(goal =>
          goal.id === saved.id ? { ...goal, updated_at: saved.updated_at } : goal
        ),
      }))
    },
    onError: (error, { profileId }) => {
      console.error('Failed to save Compass goal:', error)
      queryClient.invalidateQueries({ queryKey: compassProfileKeys.byId(profileId) })
    },
  })
}

export const useDeleteCompassGoal = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, { id: string; profileId: string }>({
    mutationFn: ({ id }) => compassProfilesApi.deleteGoal(id),
    onSuccess: (_result, { id, profileId }) => {
      updateCachedProfile(queryClient, profileId, current => ({
        ...current,
        goals: current.goals.filter(goal => goal.id !== id),
      }))
    },
    onError: error => {
      console.error('Failed to delete Compass goal:', error)
    },
  })
}

export const useAddCompassActionItem = () => {
  const queryClient = useQueryClient()

  return useMutation<CompassActionItem, Error, { profileId: string; sortOrder: number }>({
    mutationFn: ({ profileId, sortOrder }) =>
      compassProfilesApi.addActionItem(profileId, sortOrder),
    onSuccess: item => {
      updateCachedProfile(queryClient, item.profile_id, current => ({
        ...current,
        action_items: [...current.action_items, item],
      }))
    },
    onError: error => {
      console.error('Failed to add Compass action item:', error)
    },
  })
}

export const useUpdateCompassActionItem = () => {
  const queryClient = useQueryClient()

  return useMutation<
    CompassActionItem,
    Error,
    { id: string; profileId: string; patch: CompassActionItemUpdate }
  >({
    mutationFn: ({ id, patch }) => compassProfilesApi.updateActionItem(id, patch),

    onMutate: async ({ id, profileId, patch }) => {
      await queryClient.cancelQueries({ queryKey: compassProfileKeys.byId(profileId) })
      updateCachedProfile(queryClient, profileId, current => ({
        ...current,
        action_items: current.action_items.map(item =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }))
    },
    onSuccess: saved => {
      updateCachedProfile(queryClient, saved.profile_id, current => ({
        ...current,
        action_items: current.action_items.map(item =>
          item.id === saved.id ? { ...item, updated_at: saved.updated_at } : item
        ),
      }))
    },
    onError: (error, { profileId }) => {
      console.error('Failed to save Compass action item:', error)
      queryClient.invalidateQueries({ queryKey: compassProfileKeys.byId(profileId) })
    },
  })
}

export const useDeleteCompassActionItem = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, { id: string; profileId: string }>({
    mutationFn: ({ id }) => compassProfilesApi.deleteActionItem(id),
    onSuccess: (_result, { id, profileId }) => {
      updateCachedProfile(queryClient, profileId, current => ({
        ...current,
        action_items: current.action_items.filter(item => item.id !== id),
      }))
    },
    onError: error => {
      console.error('Failed to delete Compass action item:', error)
    },
  })
}
