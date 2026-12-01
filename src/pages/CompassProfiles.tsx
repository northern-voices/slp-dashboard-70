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
    <main className='flex-1 p-4 md:p-6 lg:p-8'>
      <div className='flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between'>
        <div className='space-y-1'>
          <h1 className='text-2xl font-semibold text-gray-900'>Compass Profiles</h1>
          <p className='text-gray-600'>
            Student communication profiles for {currentSchool?.name ?? 'this school'}
          </p>
        </div>

        <Button onClick={() => navigate(compassProfilesPath(currentSchool?.id, '/new'))}>
          <Plus className='w-4 h-4 mr-2' />
          New Compass Profile
        </Button>
      </div>

      <div className='bg-white border border-gray-200 rounded-lg shadow-sm'>
        <div className='p-6'>
          <CompassProfilesListContent profiles={profiles} isLoading={isLoading} />
        </div>
      </div>
    </main>
  )
}

export default CompassProfiles
