import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { compassProfilesApi } from '@/api/compassProfiles'
import { compassProfileKeys } from '@/hooks/compass/use-compass-profiles'
import type {
  CompassProfile,
  CompassProfileCreateInput,
  CompassProfileUpdate,
  CompassProfileWithItems,
} from '@/types/compass'
