import React, { useState, useEffect, useRef, Component } from 'react'
import type { ReactNode } from 'react'

import { useForm, Controller, ControllerRenderProps } from 'react-hook-form'
import { useParams, useNavigate } from 'react-router-dom'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Calendar, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { useStudentsBySchool } from '@/hooks/students/use-students'
import { useGetUsers } from '@/hooks/users/use-users'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import StudentDetailsModal from '@/components/monthly-meetings/StudentDetailsModal'
import MonthlyMeetingsStudentTable from '@/components/monthly-meetings/MonthlyMeetingStudentTable'
import { useGetMonthlyMeetingById } from '@/hooks/monthly-meetings/use-monthly-meetings-queries'
import { useConsentFormPresence } from '@/hooks/students/use-consent-forms'
import { MeetingTypeBadge } from '@/utils/meetingTypes'
import { type StudentData } from '@/api/monthlymeetings'
import { useStudentEntryAutosave } from '@/hooks/monthly-meetings/use-student-entry-autosave'
import { useMeetingFieldsAutosave } from '@/hooks/monthly-meetings/use-meeting-fields-autosave'
import { useSaveBeforeLeaving } from '@/hooks/monthly-meetings/use-save-before-leaving'
import { useOnlineStatus } from '@/hooks/use-online-status'
import SaveStatusIndicator from '@/components/monthly-meetings/SaveStatusIndicator'
import MeetingStatusBadge from '@/components/monthly-meetings/MeetingStatusBadge'
import { useSetMeetingStatus } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'

interface MeetingFormData {
  meeting_title: string
  facilitator_id: string
  attendees: string[]
  meeting_date: string
  meeting_type: string
  additional_notes: string
  action_plan: string
  topics: string
  school_visit_purpose: string
}

class PageErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className='p-8 text-red-600'>
          Something went wrong loading this page. Please refresh and try again.
        </div>
      )
    }
    return this.props.children
  }
}

const EditMonthlyMeetingContent = () => {
  const [showStudentModal, setShowStudentModal] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [attendeeInput, setAttendeeInput] = useState('')
  const [studentData, setStudentData] = useState<StudentData>({})

  const navigate = useNavigate()
  const { toast } = useToast()

  const { meetingId } = useParams<{ meetingId: string }>()
  const { currentSchool } = useCurrentSchool()

  const {
    saveStudentNow,
    markStudentsAsSaved,
    flushPendingSaves: flushStudentSaves,
    hasUnsavedChanges: hasUnsavedStudentChanges,
    isSaving: isSavingStudents,
    hasFailedSave: hasFailedStudentSave,
  } = useStudentEntryAutosave(meetingId, studentData)

  const { data: students = [], isLoading: isLoadingStudents } = useStudentsBySchool(
    currentSchool?.id
  )
  const { data: users = [], isLoading: isLoadingUsers } = useGetUsers()
  const { user } = useAuth()

  const studentIds = students.map(student => student.id)
  const { data: studentIdsWithConsent = [] } = useConsentFormPresence(studentIds)

  const { register, control, reset, watch } = useForm<MeetingFormData>({
    defaultValues: {
      meeting_title: '',
      facilitator_id: user?.id || '',
      attendees: [],
      meeting_date: '',
      meeting_type: '',
      additional_notes: '',
      action_plan: '',
      topics: '',
      school_visit_purpose: '',
    },
  })

  const watchedValues = watch()

  const {
    saveFieldsNow,
    markFieldsAsSaved,
    hasUnsavedChanges: hasUnsavedFieldChanges,
    isSaving: isSavingFields,
    hasFailedSave: hasFailedFieldsSave,
  } = useMeetingFieldsAutosave(meetingId, watchedValues)

  const flushAllSaves = () => {
    flushStudentSaves()
    saveFieldsNow()
  }

  const hasAnyUnsavedChanges = () => hasUnsavedStudentChanges() || hasUnsavedFieldChanges()

  useSaveBeforeLeaving(flushAllSaves, hasAnyUnsavedChanges)

  const isOnline = useOnlineStatus()

  const { data: meetingData, isLoading, isError } = useGetMonthlyMeetingById(meetingId)

  const hasLoadedSavedMeetingRef = useRef(false)

  useEffect(() => {
    if (!meetingData) return
    if (hasLoadedSavedMeetingRef.current) return

    hasLoadedSavedMeetingRef.current = true

    const fetchedFormData: MeetingFormData = {
      meeting_title: meetingData.meeting_title || '',
      facilitator_id: meetingData.facilitator_id || user?.id || '',
      attendees: meetingData.attendees || [],
      meeting_date: meetingData.meeting_date ? meetingData.meeting_date.split('T')[0] : '',
      meeting_type: meetingData.meeting_type || '',
      additional_notes: meetingData.additional_notes || '',
      action_plan: meetingData.action_plan || '',
      topics: meetingData.topics || '',
      school_visit_purpose: meetingData.school_visit_purpose || '',
    }

    const fetchedStudentData: StudentData = {}

    if (meetingData.student_updates?.length > 0) {
      meetingData.student_updates.forEach(update => {
        fetchedStudentData[update.student_id] = {
          sessions_attended: update.sessions_attended,
          sessions_absent: update.sessions_absent,
          meeting_notes: update.meeting_notes || '',
        }
      })
    }

    reset(fetchedFormData)
    setStudentData(fetchedStudentData)
    markStudentsAsSaved(fetchedStudentData)
    markFieldsAsSaved(fetchedFormData)
  }, [meetingData, reset, user?.id, markStudentsAsSaved, markFieldsAsSaved])

  useEffect(() => {
    if (isError) {
      toast({
        title: 'Error',
        description: 'Failed to load meeting data',
        variant: 'destructive',
      })
      goToMeetingsList()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError])

  const handleAttendeeKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: ControllerRenderProps<MeetingFormData, 'attendees'>
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const trimmed = attendeeInput.trim()
      if (trimmed && !field.value.includes(trimmed)) {
        field.onChange([...field.value, trimmed])
        setAttendeeInput('')
      }
    } else if (e.key === 'Backspace' && attendeeInput === '' && field.value.length > 0) {
      field.onChange(field.value.slice(0, -1))
    }
  }

  const handleAttendeeBlur = (field: ControllerRenderProps<MeetingFormData, 'attendees'>) => {
    const trimmed = attendeeInput.trim()
    if (trimmed && !field.value.includes(trimmed)) {
      field.onChange([...field.value, trimmed])
      setAttendeeInput('')
    }
  }

  const meetingsListPath = currentSchool?.id
    ? `/school/${currentSchool.id}/monthly-meetings`
    : '/monthly-meetings'

  const goToMeetingsList = () => {
    saveFieldsNow()
    navigate(meetingsListPath, { state: { activeTab: watchedValues.meeting_type } })
  }

  const { mutateAsync: setMeetingStatus, isPending: isUpdatingStatus } = useSetMeetingStatus()

  const isMeetingComplete = meetingData?.status === 'complete'
  const hasFailedAnySave = hasFailedStudentSave || hasFailedFieldsSave

  const finishMeeting = async () => {
    // Retries stop once the page closes, so don't let someone leave a meeting marked
    // complete while some of its notes still haven't reached the server
    if (hasFailedAnySave) {
      toast({
        title: "Some changes haven't saved yet",
        description: 'Wait for "All changes saved", then finish the meeting.',
        variant: 'destructive',
      })
      return
    }

    // Send anything typed in the last second before the status change
    flushAllSaves()

    try {
      await setMeetingStatus({ id: meetingId, status: 'complete' })
    } catch {
      toast({
        title: "Couldn't finish the meeting",
        description: 'Your notes are saved. Please try Finish meeting again.',
        variant: 'destructive',
      })
      return
    }

    toast({ title: 'Meeting finished' })
    goToMeetingsList()
  }

  const reopenMeeting = async () => {
    try {
      await setMeetingStatus({ id: meetingId, status: 'in_progress' })
    } catch {
      toast({
        title: "Couldn't mark the meeting as in progress",
        description: 'Please try again.',
        variant: 'destructive',
      })
    }
  }

  const hasStudentData = (studentId: string) => {
    const data = studentData[studentId]
    return data && (data.sessions_attended !== null || (data.meeting_notes ?? '').trim() !== '')
  }

  const hasStudentEntries = Object.keys(studentData).length > 0

  return (
    <>
      {/* Wider than the Start page so the student table and its filters have room */}
      <div className='max-w-6xl mx-auto'>
        <div className='flex items-center gap-4 mb-6'>
          <Button
            variant='ghost'
            size='sm'
            onClick={goToMeetingsList}
            className='text-gray-600 hover:text-gray-900'>
            <ChevronLeft className='w-4 h-4 mr-1' />
            Back
          </Button>
          <div className='w-px h-4 bg-gray-300' />
          <h1 className='text-2xl font-semibold text-gray-900'>Edit Monthly Meeting</h1>
          {meetingData && <MeetingStatusBadge status={meetingData.status} showWhenComplete />}
          {!isLoading && (
            <div className='ml-auto'>
              <SaveStatusIndicator
                isSaving={isSavingStudents || isSavingFields}
                hasFailedSave={hasFailedStudentSave || hasFailedFieldsSave}
                isOnline={isOnline}
              />
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Calendar className='w-5 h-5 text-blue-600' />
              Meeting Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className='flex items-center justify-center py-16'>
                <div className='text-center'>
                  <div className='w-8 h-8 mx-auto mb-4 border-b-2 border-blue-600 rounded-full animate-spin'></div>
                  <p className='text-sm text-gray-600'>Loading meeting data...</p>
                </div>
              </div>
            ) : (
              <form onSubmit={event => event.preventDefault()} className='space-y-6'>
                <div className='space-y-4'>
                  <div className='grid grid-cols-3 gap-4'>
                    <div className='col-span-2 space-y-2'>
                      <Label htmlFor='meeting_title'>Meeting Title *</Label>
                      <Input
                        id='meeting_title'
                        {...register('meeting_title', { required: true })}
                        placeholder='e.g., October Monthly Progress Review'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='meeting_date'>Date *</Label>
                      <Input
                        id='meeting_date'
                        type='date'
                        {...register('meeting_date', { required: true })}
                      />
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='facilitator_id'>Meeting Facilitator</Label>
                    <Controller
                      name='facilitator_id'
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={isLoadingUsers}>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={isLoadingUsers ? 'Loading...' : 'Select a facilitator'}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {users.map(user => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.first_name} {user.last_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='attendees'>Attendees</Label>
                    <Controller
                      name='attendees'
                      control={control}
                      render={({ field }) => (
                        <div
                          className={cn(
                            'min-h-[42px] w-full rounded-md border border-input bg-background',
                            'px-3 py-2 text-sm ring-offset-background',
                            'focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2'
                          )}>
                          <div className='flex flex-wrap gap-2'>
                            {field.value.map((attendee, index) => (
                              <Badge
                                key={index}
                                variant='secondary'
                                className='flex items-center gap-1 px-2 py-1'>
                                <span>{attendee}</span>
                                <button
                                  type='button'
                                  onClick={() =>
                                    field.onChange(field.value.filter(a => a !== attendee))
                                  }
                                  className='ml-1 rounded-full hover:bg-muted-foreground/20 p-0.5'>
                                  <X className='w-3 h-3' />
                                </button>
                              </Badge>
                            ))}
                            <input
                              type='text'
                              id='attendees'
                              value={attendeeInput}
                              onChange={e => setAttendeeInput(e.target.value)}
                              onKeyDown={e => handleAttendeeKeyDown(e, field)}
                              onBlur={() => handleAttendeeBlur(field)}
                              placeholder={
                                field.value.length === 0 ? 'Type name and press Enter' : ''
                              }
                              className='flex-1 min-w-[120px] outline-none bg-transparent'
                            />
                          </div>
                        </div>
                      )}
                    />
                    <p className='text-sm text-gray-500'>
                      Type a name and press Enter to add. Click the × or hit Backspace to remove.
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label>Meeting Type</Label>
                    <div className='flex items-center w-full h-12 px-3 py-2 text-sm border rounded-md cursor-not-allowed border-input bg-background opacity-60'>
                      <MeetingTypeBadge type={watchedValues.meeting_type || null} />
                    </div>
                  </div>

                  {/* Coaching Call only */}
                  {watchedValues.meeting_type === 'coaching_call' && (
                    <div className='space-y-2'>
                      <Label htmlFor='topics'>Topics</Label>
                      <Textarea
                        id='topics'
                        {...register('topics')}
                        placeholder='Topics to be discussed...'
                        rows={4}
                      />
                    </div>
                  )}

                  {/* School Visit Summary only */}
                  {watchedValues.meeting_type === 'school_visit_summary' && (
                    <div className='space-y-2'>
                      <Label htmlFor='school_visit_purpose'>School Visit Purpose</Label>
                      <Textarea
                        id='school_visit_purpose'
                        {...register('school_visit_purpose')}
                        placeholder='Purpose of the school visit...'
                        rows={4}
                      />
                    </div>
                  )}

                  {/* Students for Progress Check-ins, and for older meetings that already have student entries */}
                  {(watchedValues.meeting_type === 'progress_checkin' || hasStudentEntries) && (
                    <div className='space-y-2'>
                      <Label>Students</Label>
                      <div className='overflow-hidden bg-white border border-gray-200 rounded-lg'>
                        <MonthlyMeetingsStudentTable
                          students={students}
                          isLoading={isLoadingStudents}
                          studentData={studentData}
                          onStudentClick={student => {
                            setSelectedStudent(student)
                            setShowStudentModal(true)
                          }}
                          hasStudentData={hasStudentData}
                          schoolId={currentSchool?.id}
                          studentIdsWithConsent={studentIdsWithConsent}
                        />
                      </div>
                    </div>
                  )}

                  {/* Notes and action plan for every meeting type (unchanged) */}
                  {watchedValues.meeting_type && (
                    <>
                      <div className='space-y-2'>
                        <Label htmlFor='additional_notes'>Additional Notes</Label>
                        <Textarea
                          id='additional_notes'
                          {...register('additional_notes')}
                          placeholder='Additional notes to be added...'
                          rows={4}
                        />
                      </div>

                      <div className='space-y-2'>
                        <Label htmlFor='action_plan'>Action Plan</Label>
                        <Textarea
                          id='action_plan'
                          {...register('action_plan')}
                          placeholder='Action plan and next steps...'
                          rows={4}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className='flex justify-end pt-4'>
                  {isMeetingComplete ? (
                    <div className='flex gap-3'>
                      <Button
                        type='button'
                        variant='outline'
                        onClick={reopenMeeting}
                        disabled={isUpdatingStatus}>
                        Mark as in progress
                      </Button>
                      <Button
                        type='button'
                        className='bg-blue-600 hover:bg-blue-700'
                        onClick={goToMeetingsList}>
                        Done
                      </Button>
                    </div>
                  ) : (
                    <div className='flex gap-3'>
                      {/* Everything autosaves, so leaving keeps the meeting In progress to finish later */}
                      <Button type='button' variant='outline' onClick={goToMeetingsList}>
                        Save and finish later
                      </Button>
                      <Button
                        type='button'
                        className='bg-blue-600 hover:bg-blue-700'
                        onClick={finishMeeting}
                        disabled={isUpdatingStatus}>
                        Finish meeting
                      </Button>
                    </div>
                  )}
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Student Details Modal */}
        <StudentDetailsModal
          open={showStudentModal}
          onClose={() => {
            if (selectedStudent) {
              saveStudentNow(selectedStudent.id)
            }
            setShowStudentModal(false)
            setSelectedStudent(null)
          }}
          selectedStudent={selectedStudent}
          studentData={studentData}
          setStudentData={setStudentData}
          meetingId={meetingId}
        />
      </div>
    </>
  )
}

const EditMonthlyMeeting = () => {
  const { meetingId } = useParams<{ meetingId: string }>()

  return (
    <PageErrorBoundary>
      {/* A different meeting gets a fresh page, so one meeting's state can never be saved into another */}
      <EditMonthlyMeetingContent key={meetingId} />
    </PageErrorBoundary>
  )
}

export default EditMonthlyMeeting
