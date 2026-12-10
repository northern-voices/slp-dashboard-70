import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Calendar, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useAuth } from '@/contexts/AuthContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useToast } from '@/hooks/use-toast'
import { useCreateMonthlyMeeting } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'

const MEETING_TYPE_OPTIONS = [
  { value: 'progress_checkin', label: 'Progress Check-in' },
  { value: 'coaching_call', label: 'Coaching Call' },
  { value: 'school_visit_summary', label: 'School Visit Summary' },
]

const buildDefaultTitle = (meetingType: string) => {
  const month = new Date().toLocaleDateString('en-US', { month: 'long' })
  const titleByType: Record<string, string> = {
    progress_checkin: `${month} Monthly Meeting`,
    coaching_call: `${month} Coaching Call`,
    school_visit_summary: `${month} School Visit Summary`,
  }
  return titleByType[meetingType] ?? `${month} Monthly Meeting`
}

const getTodayDateString = () => {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

const StartMonthlyMeeting = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const { user } = useAuth()
  const { currentSchool } = useCurrentSchool()
  const createMonthlyMeeting = useCreateMonthlyMeeting()

  // The list page passes the tab the clinician was on
  const typeFromList: string = location.state?.meeting_type ?? 'progress_checkin'

  const [meetingType, setMeetingType] = useState(typeFromList)
  const [meetingTitle, setMeetingTitle] = useState(() => buildDefaultTitle(typeFromList))
  const [meetingDate, setMeetingDate] = useState(getTodayDateString)

  const meetingsListPath = currentSchool?.id
    ? `/school/${currentSchool.id}/monthly-meetings`
    : '/monthly-meetings'

  const handleTypeChange = (newType: string) => {
    // Only replace the title if it's still the default, so a custom title isn't lost
    const isTitleStillDefault = meetingTitle === buildDefaultTitle(meetingType)
    if (isTitleStillDefault) {
      setMeetingTitle(buildDefaultTitle(newType))
    }
    setMeetingType(newType)
  }

  const trimmedTitle = meetingTitle.trim()
  const canStart =
    Boolean(currentSchool?.id && trimmedTitle && meetingDate) && !createMonthlyMeeting.isPending

  const handleStart = () => {
    if (!canStart) return

    createMonthlyMeeting.mutate(
      {
        meeting_title: trimmedTitle,
        meeting_date: meetingDate,
        meeting_type: meetingType,
        attendees: [],
        school_id: currentSchool.id,
        facilitator_id: user?.id ?? null,
      },
      {
        onSuccess: meeting => {
          // replace: Back from the Edit page goes to the list, not back here,
          // so the same meeting can't be started twice by accident
          navigate(`/school/${currentSchool.id}/monthly-meetings/edit/${meeting.id}`, {
            replace: true,
          })
        },
        onError: error => {
          toast({
            title: "Couldn't start the meeting",
            description: error.message,
            variant: 'destructive',
          })
        },
      }
    )
  }

  return (
    <div className='max-w-4xl mx-auto'>
      <div className='flex items-center gap-4 mb-6'>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => navigate(meetingsListPath, { state: { activeTab: typeFromList } })}
          className='text-gray-600 hover:text-gray-900'>
          <ChevronLeft className='w-4 h-4 mr-1' />
          Back
        </Button>
        <div className='w-px h-4 bg-gray-300' />
        <h1 className='text-2xl font-semibold text-gray-900'>New Monthly Meeting</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Calendar className='w-5 h-5 text-blue-600' />
            Start a meeting
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Unlike the Edit page, Enter here should submit: it starts the meeting */}
          <form
            onSubmit={event => {
              event.preventDefault()
              handleStart()
            }}
            className='space-y-6'>
            <div className='space-y-2'>
              <Label>Meeting Type</Label>
              <RadioGroup value={meetingType} onValueChange={handleTypeChange}>
                {MEETING_TYPE_OPTIONS.map(option => (
                  <div key={option.value} className='flex items-center gap-2'>
                    <RadioGroupItem value={option.value} id={`meeting-type-${option.value}`} />
                    <label htmlFor={`meeting-type-${option.value}`} className='text-sm font-medium'>
                      {option.label}
                    </label>
                  </div>
                ))}
              </RadioGroup>
              <p className='text-sm text-gray-500'>
                The type can't be changed after the meeting is started.
              </p>
            </div>

            <div className='grid grid-cols-3 gap-4'>
              <div className='col-span-2 space-y-2'>
                <Label htmlFor='meeting_title'>Meeting Title *</Label>
                <Input
                  id='meeting_title'
                  value={meetingTitle}
                  onChange={event => setMeetingTitle(event.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='meeting_date'>Date *</Label>
                <Input
                  id='meeting_date'
                  type='date'
                  value={meetingDate}
                  onChange={event => setMeetingDate(event.target.value)}
                />
              </div>
            </div>

            <div className='flex justify-end'>
              <Button type='submit' className='bg-blue-600 hover:bg-blue-700' disabled={!canStart}>
                {createMonthlyMeeting.isPending ? 'Starting...' : 'Start meeting'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default StartMonthlyMeeting
