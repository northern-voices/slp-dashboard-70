import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import StudentSearchSelector from '@/components/screening/StudentSearchSelector'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useStudent } from '@/hooks/students/use-students'
import { useToast } from '@/hooks/use-toast'
import { useCreateCompassProfile } from '@/hooks/compass/use-compass-profiles-mutations'
import {
  buildCompassCreateInput,
  compassProfilesPath,
} from '@/components/features/compass/compassFormUtils'
import type { Student } from '@/types/database'

const CompassProfileNew = () => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const lockedStudentId = searchParams.get('studentId') ?? undefined

  const { currentSchool } = useCurrentSchool()
  const { userProfile } = useOrganization()
  const { toast } = useToast()
  const { data: lockedStudent, isLoading: isLoadingLockedStudent } = useStudent(lockedStudentId)
  const createProfile = useCreateCompassProfile()

  const student = lockedStudentId ? (lockedStudent ?? null) : selectedStudent
  const createInput = student ? buildCompassCreateInput(student, currentSchool, userProfile) : null

  const handleCreate = () => {
    if (!createInput) return

    createProfile.mutate(createInput, {
      onSuccess: profile => {
        navigate(compassProfilesPath(currentSchool?.id, `/${profile.id}`), { replace: true })
      },
      onError: error => {
        toast({
          title: "Couldn't create the profile",
          description: error.message,
          variant: 'destructive',
        })
      },
    })
  }

  return (
    <main className='flex-1 p-4 md:p-6 lg:p-8'>
      <div className='mb-6'>
        <div className='flex items-center gap-4 mb-4'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => navigate(-1)}
            className='px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100'>
            <ChevronLeft className='w-4 h-4 mr-1' />
            Back
          </Button>
        </div>

        <div className='space-y-1'>
          <h1 className='text-2xl font-semibold text-gray-900'>New Compass Profile</h1>
          <p className='text-gray-600'>
            {student
              ? `Creating a Compass profile for ${student.first_name} ${student.last_name}`
              : 'Creating a new Compass profile'}
          </p>
        </div>
      </div>

      <div className='bg-white border border-gray-200 rounded-lg shadow-sm'>
        <div className='p-6 space-y-4'>
          <div className='space-y-1'>
            <h2 className='text-lg font-semibold text-gray-900'>Student</h2>
            <p className='text-sm text-gray-600'>
              The student's name, date of birth and school, and your name as the clinician, are
              filled in for you. Everything stays editable.
            </p>
          </div>

          {lockedStudentId ? (
            <div className='p-3 border border-blue-200 rounded-lg bg-blue-50'>
              <span className='font-medium text-blue-900'>
                {isLoadingLockedStudent
                  ? 'Loading student...'
                  : `${lockedStudent?.first_name ?? ''} ${lockedStudent?.last_name ?? ''}`}
              </span>
            </div>
          ) : (
            <StudentSearchSelector
              selectedStudent={selectedStudent}
              onStudentSelect={setSelectedStudent}
              isStudentCreatable={false}
            />
          )}

          <Button onClick={handleCreate} disabled={!createInput || createProfile.isPending}>
            {createProfile.isPending ? 'Creating...' : 'Create Profile'}
          </Button>
        </div>
      </div>
    </main>
  )
}

export default CompassProfileNew
