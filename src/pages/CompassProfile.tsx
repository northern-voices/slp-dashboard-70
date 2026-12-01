import { ArrowLeft } from 'lucide-react'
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
    <div className='w-full min-h-screen overflow-hidden'>
      <div className='pb-8 space-y-6 sm:space-y-8'>
        <div className='flex items-center gap-4 px-1 sm:px-0'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => navigate(-1)}
            className='flex items-center gap-2'>
            <ArrowLeft className='w-4 h-4' />
            Back
          </Button>
        </div>

        <div className='w-full max-w-5xl'>
          <CompassProfileBuilder
            profileId={profileId}
            onDeleted={() => navigate(compassProfilesPath(currentSchool?.id), { replace: true })}
          />
        </div>
      </div>
    </div>
  )
}

export default CompassProfile
