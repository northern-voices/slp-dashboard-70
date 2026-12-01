import { ChevronLeft } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useRedirectOnSchoolChange } from '@/hooks/use-redirect-on-school-change'
import CompassProfileBuilder from '@/components/features/compass/CompassProfileBuilder'
import { compassProfilesPath } from '@/components/features/compass/compassFormUtils'

const CompassProfile = () => {
  const navigate = useNavigate()
  const { profileId } = useParams<{ profileId: string }>()
  const { currentSchool } = useCurrentSchool()

  // Switching schools while a profile is open goes to the new school's list
  useRedirectOnSchoolChange('/compass-profiles')

  if (!profileId) return null

  return (
    <main className='flex-1 p-4 md:p-6 lg:p-8'>
      <div className='mb-4'>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => navigate(-1)}
          className='px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100'>
          <ChevronLeft className='w-4 h-4 mr-1' />
          Back
        </Button>
      </div>

      <CompassProfileBuilder
        profileId={profileId}
        onDeleted={() => navigate(compassProfilesPath(currentSchool?.id), { replace: true })}
      />
    </main>
  )
}

export default CompassProfile
