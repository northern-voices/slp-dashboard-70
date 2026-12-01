import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
    <div className='w-full min-h-screen overflow-hidden'>
      <div className='pb-8 space-y-6 sm:space-y-8'>
        <div className='flex flex-col gap-6 px-1 sm:px-0'>
          <div className='flex items-center gap-4'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => navigate(-1)}
              className='flex items-center gap-2'>
              <ArrowLeft className='w-4 h-4' />
              Back
            </Button>

            <div className='space-y-1 sm:space-y-2'>
              <h1 className='text-xl font-semibold text-gray-900 sm:text-2xl lg:text-3xl'>
                New Compass Profile
              </h1>
              <p className='text-sm text-gray-600 sm:text-base'>
                Start a student communication profile
              </p>
            </div>
          </div>

          <Card className='max-w-xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Student</CardTitle>
              <CardDescription>
                The student's name, date of birth and school, and your name as the clinician, are
                filled in for you. Everything stays editable.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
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
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default CompassProfileNew
