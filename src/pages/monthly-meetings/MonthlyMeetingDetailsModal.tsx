import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Calendar, User, FileText, X, Users, Edit2, Save, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { MonthlyMeeting } from '@/api/monthlymeetings'
import { schoolGradesApi, type SchoolGrade } from '@/api/schoolGrades'
import { parseDateSafely } from '@/utils/dateUtils'
import { MeetingTypeBadge } from '@/utils/meetingTypes'
import MeetingStatusBadge from '@/components/monthly-meetings/MeetingStatusBadge'

interface MonthlyMeetingDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  meeting: MonthlyMeeting | null
}

const MonthlyMeetingDetailsModal = ({
  isOpen,
  onClose,
  meeting,
}: MonthlyMeetingDetailsModalProps) => {
  const [isEditingNotes, setIsEditingNotes] = useState(false)
  const [notesText, setNotesText] = useState('')
  const [gradesMap, setGradesMap] = useState<Map<string, SchoolGrade>>(new Map())
  const navigate = useNavigate()
  const { currentSchool } = useCurrentSchool()

  // Fetch grades when modal opens
  useEffect(() => {
    const fetchGrades = async () => {
      if (!meeting?.school_id) {
        setGradesMap(new Map())
        return
      }

      try {
        const grades = await schoolGradesApi.getSchoolGradesBySchool(meeting.school_id)
        const map = new Map<string, SchoolGrade>()
        grades.forEach(grade => {
          map.set(grade.id, grade)
        })
        setGradesMap(map)
      } catch (error) {
        console.error('Error fetching grades:', error)
        setGradesMap(new Map())
      }
    }

    if (isOpen && meeting) {
      fetchGrades()
    }
  }, [isOpen, meeting])

  // Helper function to get student's current grade
  const getStudentGrade = (student): string | null => {
    if (!student?.current_grade_id) {
      return null
    }
    const grade = gradesMap.get(student.current_grade_id)
    return grade ? grade.grade_level : null
  }

  if (!meeting) return null

  const handleEditMeeting = () => {
    if (currentSchool?.id) {
      navigate(`/school/${currentSchool.id}/monthly-meetings/edit/${meeting.id}`)
    } else {
      navigate(`/monthly-meetings/edit/${meeting.id}`)
    }
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <div className='flex items-center justify-between'>
            <DialogTitle className='flex items-center gap-2'>
              <FileText className='w-5 h-5' />
              Monthly Meeting Details
            </DialogTitle>
            <div className='flex items-center gap-2'>
              <Button variant='outline' size='sm' onClick={handleEditMeeting}>
                <Edit2 className='w-4 h-4 mr-2' />
                Edit Meeting
              </Button>
              <Button variant='ghost' size='sm' onClick={onClose}>
                <X className='w-4 h-4' />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className='space-y-6'>
          {/* Header Information */}
          <div className='flex flex-col gap-6 p-4 rounded-lg md:flex-row md:justify-between bg-gray-50'>
            <div className='md:w-2/3'>
              <h3 className='mb-2 font-medium text-gray-900'>Meeting Information</h3>
              <div className='space-y-2'>
                <div className='flex items-center gap-2'>
                  <FileText className='w-4 h-4 text-gray-500' />
                  <span className='text-lg font-medium'>{meeting.meeting_title}</span>
                </div>
                <div className='flex items-center gap-2 ml-6'>
                  <MeetingTypeBadge type={meeting.meeting_type} />
                  <MeetingStatusBadge status={meeting.status} showWhenComplete />
                </div>
                <div className='flex items-center gap-2 ml-6'>
                  <Calendar className='w-4 h-4 text-gray-500' />
                  <span className='text-sm text-gray-600'>
                    {format(parseDateSafely(meeting.meeting_date), 'EEEE, MMMM d, yyyy')}
                  </span>
                </div>
              </div>
            </div>

            <div className='md:w-1/3'>
              <h3 className='mb-2 font-medium text-gray-900'>Facilitator</h3>
              <div className='space-y-1'>
                <div className='flex items-center gap-2'>
                  <User className='w-4 h-4 text-gray-500' />
                  <span className='text-sm text-gray-600'>
                    {meeting.facilitator
                      ? `${meeting.facilitator.first_name} ${meeting.facilitator.last_name}`
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Attendees Section */}
          {meeting.attendees && meeting.attendees.length > 0 && (
            <div className='space-y-4'>
              <div className='flex items-center gap-2'>
                <Users className='w-5 h-5 text-gray-700' />
                <h3 className='font-medium text-gray-900'>
                  Attendees ({meeting.attendees.length})
                </h3>
              </div>
              <div className='flex flex-wrap gap-2'>
                {meeting.attendees.map((attendee, index) => (
                  <Badge key={index} className='font-medium text-blue-800 bg-blue-100'>
                    {attendee}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Student Updates Section */}
          {meeting.student_updates && meeting.student_updates.length > 0 && (
            <div className='space-y-4'>
              <h3 className='font-medium text-gray-900'>
                Student Updates ({meeting.student_updates.length})
              </h3>
              <div className='grid grid-cols-1 gap-4'>
                {meeting.student_updates.map((update, index) => (
                  <div key={index} className='p-4 border border-gray-200 rounded-lg bg-gray-50'>
                    {/* Student Header */}
                    <div className='flex flex-wrap items-center gap-2 mb-4'>
                      <User className='w-4 h-4 text-gray-500' />
                      <span className='font-medium text-gray-900'>
                        {update.student?.first_name} {update.student?.last_name}
                      </span>
                      {getStudentGrade(update.student) && (
                        <Badge variant='outline' className='text-xs'>
                          {getStudentGrade(update.student)}
                        </Badge>
                      )}
                      {update.student?.program_status === 'sub' && (
                        <Badge className='text-xs text-orange-800 bg-orange-100'>Sub</Badge>
                      )}
                    </div>

                    {/* Sessions and Notes Grid */}
                    <div className='grid grid-cols-1 md:grid-cols-[200px_1fr] gap-1'>
                      {/* Left Column */}
                      <div className='flex flex-col gap-3'>
                        <div className='flex flex-col gap-2'>
                          <h5 className='text-xs font-semibold text-gray-600'>
                            Sessions Attended:
                          </h5>
                          {update.sessions_attended !== null &&
                          update.sessions_attended !== undefined ? (
                            <Badge className='text-blue-800 bg-blue-100 w-fit'>
                              {update.sessions_attended}{' '}
                              {update.sessions_attended === 1 ? 'session' : 'sessions'}
                            </Badge>
                          ) : (
                            <span className='text-sm italic text-gray-500'>Not recorded</span>
                          )}
                        </div>

                        <div className='flex flex-col gap-2'>
                          <h5 className='text-xs font-semibold text-gray-600'>Sessions Absent:</h5>
                          {update.sessions_absent !== null &&
                          update.sessions_absent !== undefined ? (
                            <Badge className='text-orange-800 bg-orange-100 w-fit'>
                              {update.sessions_absent}{' '}
                              {update.sessions_absent === 1 ? 'session' : 'sessions'}
                            </Badge>
                          ) : (
                            <span className='text-sm italic text-gray-500'>Not recorded</span>
                          )}
                        </div>
                      </div>

                      {/* Meeting Notes - Right Column */}
                      <div className='flex flex-col gap-2'>
                        <h5 className='text-xs font-semibold text-gray-600'>Notes:</h5>
                        {update.meeting_notes ? (
                          <p className='text-sm text-gray-700 whitespace-pre-wrap'>
                            {update.meeting_notes}
                          </p>
                        ) : (
                          <p className='text-sm italic text-gray-500'>No notes recorded</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Meeting Additional Notes Section */}
          {meeting.additional_notes && (
            <div className='space-y-4'>
              <h3 className='font-medium text-gray-900'>Additional Notes</h3>
              <div className='p-4 border border-gray-200 rounded-lg bg-gray-50'>
                <p className='text-sm text-gray-700 whitespace-pre-wrap'>
                  {meeting.additional_notes}
                </p>
              </div>
            </div>
          )}

          {/* Action Plan Section */}
          {meeting.action_plan && (
            <div className='space-y-4'>
              <h3 className='font-medium text-gray-900'>Action Plan</h3>
              <div className='p-4 border border-gray-200 rounded-lg bg-gray-50'>
                <p className='text-sm text-gray-700 whitespace-pre-wrap'>{meeting.action_plan}</p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default MonthlyMeetingDetailsModal
