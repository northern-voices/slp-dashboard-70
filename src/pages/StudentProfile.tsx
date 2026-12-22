import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useRedirectOnSchoolChange } from '@/hooks/use-redirect-on-school-change'
import ErrorMessage from '@/components/common/ErrorMessage'
import StudentInfoHeader from '@/components/students/StudentInfoHeader'
import StudentScreeningHistory from '@/components/students/StudentScreeningHistory'
import StudentDetailPagination from '@/components/students/StudentDetailPagination'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useToast } from '@/hooks/use-toast'
import { useStudentsBySchool } from '@/hooks/students/use-students'
import StudentPageMonthlyMeetingsTable from '@/components/monthly-meetings/StudentPageMonthlyMeetingsTable'
import ConsentFormsSection from '@/components/students/ConsentFormsSection'
import DocumentsSection from '@/components/students/DocumentsSection'
import StudentProfileSkeleton from '@/components/skeletons/StudentProfileSkeleton'
import StudentPageCustomizableGoalSheetsTable from '@/components/features/goalSheets/StudentPageCustomizableGoalSheetsTable'
import { paths } from '@/lib/paths'

const StudentProfileContent = () => {
  const { studentId, schoolId } = useParams<{ studentId: string; schoolId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const { userProfile } = useOrganization()
  const { currentSchool } = useCurrentSchool()
  const { toast } = useToast()

  useRedirectOnSchoolChange(paths.students)

  // Check if we came from screenings
  const fromScreenings = location.state?.from === 'screenings'
  const fromHearingScreenings = location.state?.from === 'hearing-screenings'

  // Determine which school to fetch students from
  const targetSchoolId = schoolId || currentSchool?.id

  const {
    data: allStudents = [],
    isLoading: loading,
    error: queryError,
  } = useStudentsBySchool(targetSchoolId)

  const currentStudentIndex = allStudents.findIndex(s => s.id === studentId)
  const student = currentStudentIndex >= 0 ? allStudents[currentStudentIndex] : null

  // Handle errors
  const error = queryError
    ? 'Failed to load students.'
    : !targetSchoolId
      ? 'No school context available.'
      : !studentId
        ? 'Student ID is required.'
        : currentStudentIndex === -1 && allStudents.length > 0
          ? 'Student not found in this school.'
          : null

  const handleNavigatePrevious = () => {
    if (currentStudentIndex > 0) {
      const previousStudent = allStudents[currentStudentIndex - 1]
      navigate(paths.studentProfile(schoolId, previousStudent.id))
    }
  }

  const handleNavigateNext = () => {
    if (currentStudentIndex < allStudents.length - 1) {
      const nextStudent = allStudents[currentStudentIndex + 1]
      navigate(paths.studentProfile(schoolId, nextStudent.id))
    }
  }

  const handleNavigateBack = () => {
    if (fromHearingScreenings) {
      navigate(paths.hearing.screenings(schoolId))
      return
    }

    if (fromScreenings) {
      navigate(paths.speech.screenings(schoolId))
      return
    }

    navigate(-1)
  }

  const handleAddHearingScreening = () => {
    navigate(paths.hearing.screeningCreate(schoolId, studentId))
  }

  const handleAddSpeechScreening = () => {
    navigate(paths.speech.screeningCreate(schoolId, studentId))
  }

  if (loading) return <StudentProfileSkeleton />
  if (error) return <ErrorMessage message={error} />
  if (!student) return <div className='p-8 text-center'>Student not found</div>

  const userName = userProfile
    ? `${userProfile.first_name} ${userProfile.last_name}`
    : 'Dr. Sarah Johnson'
  const userRole = userProfile?.role || 'slp'

  const hasPrevious = currentStudentIndex > 0
  const hasNext = currentStudentIndex < allStudents.length - 1

  return (
    <main className='flex-1 p-4 pb-8 md:p-6 lg:p-8'>
      <StudentDetailPagination
        currentStudent={`${student.first_name} ${student.last_name}`}
        currentIndex={currentStudentIndex}
        totalStudents={allStudents.length}
        onNavigateBack={handleNavigateBack}
        onNavigatePrevious={handleNavigatePrevious}
        onNavigateNext={handleNavigateNext}
        hasPrevious={hasPrevious}
        hasNext={hasNext}
      />

      <div className='space-y-6'>
        <StudentInfoHeader student={student} isLoading={loading} />
        <StudentScreeningHistory
          studentId={studentId}
          student={student}
          onAddHearingScreening={handleAddHearingScreening}
          onAddSpeechScreening={handleAddSpeechScreening}
        />
        <StudentPageMonthlyMeetingsTable studentId={studentId} />
        <StudentPageCustomizableGoalSheetsTable studentId={studentId} />
        <ConsentFormsSection student={student} />
        <DocumentsSection student={student} />
      </div>
    </main>
  )
}

const StudentProfile = () => {
  return <StudentProfileContent />
}

export default StudentProfile
