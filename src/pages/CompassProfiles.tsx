import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useCompassProfilesBySchool } from '@/hooks/compass/use-compass-profiles'
import CompassProfilesListContent from '@/components/features/compass/CompassProfilesListContent'
import { compassProfilesPath } from '@/components/features/compass/compassFormUtils'

const CompassProfiles = () => {
  const navigate = useNavigate()
  const { currentSchool } = useCurrentSchool()
  const { data: profiles = [], isLoading } = useCompassProfilesBySchool(currentSchool?.id)

  return (
    <div className='w-full min-h-screen overflow-hidden'>
      <div className='pb-8 space-y-6 sm:space-y-8'>
        <div className='flex flex-col gap-4 px-1 sm:flex-row sm:items-center sm:justify-between sm:px-0'>
          <div className='space-y-1 sm:space-y-2'>
            <h1 className='text-xl font-semibold text-gray-900 sm:text-2xl lg:text-3xl'>
              Compass Profiles
            </h1>
            <p className='text-sm text-gray-600 sm:text-base'>
              Student communication profiles for {currentSchool?.name ?? 'this school'}
            </p>
          </div>

          <Button onClick={() => navigate(compassProfilesPath(currentSchool?.id, '/new'))}>
            <Plus className='w-4 h-4 mr-2' />
            New Compass Profile
          </Button>
        </div>

        <div className='w-full max-w-full'>
          <CompassProfilesListContent profiles={profiles} isLoading={isLoading} />
        </div>
      </div>
    </div>
  )
}

export default CompassProfiles
