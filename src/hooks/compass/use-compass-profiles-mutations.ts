import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { compassProfilesApi } from '@/api/compassProfiles'
import { compassProfileKeys } from '@/hooks/compass/use-compass-profiles'
import type {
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

export const useCreateCompassProfile = () => {
  const queryClient = useQueryClient()

  return useMutation<CompassProfileWithItems, Error, CompassProfileCreateInput>({
    mutationFn: input => compassProfilesApi.createProfile(input),
    onSuccess: profile => {
      queryClient.setQueryData(compassProfileKeys.byId(profile.id), profile)
      queryClient.invalidateQueries({
        queryKey: compassProfileKeys.byStudent(profile.student_id),
      })
    },
    onError: error => {
      console.error('Failed to create COMPASS profile:', error)
    },
  })
}

export const useUpdateCompassProfile = () => {
  const queryClient = useQueryClient()

  return useMutation<CompassProfile, Error, { id: string; patch: CompassProfileUpdate }>({
    mutationFn: ({ id, patch }) => compassProfilesApi.updateProfile(id, patch),
    onSuccess: saved => {
      updateCachedProfile(queryClient, saved.id, current => ({ ...current, ...saved }))
      queryClient.invalidateQueries({ queryKey: compassProfileKeys.byStudent(saved.student_id) })
    },
    onError: error => {
      console.error('Failed to save COMPASS profile:', error)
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
      console.error('Failed to delete COMPASS profile:', error)
    },
  })
}
