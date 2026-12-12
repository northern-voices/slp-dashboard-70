import { AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import type { MonthlyMeeting } from '@/api/monthlymeetings'

interface InProgressReportWarningProps {
  meetings: MonthlyMeeting[]
}

// Sending is still allowed (someone may simply have forgotten to click Finish meeting),
// but the sender should know the report might be missing notes
const InProgressReportWarning = ({ meetings }: InProgressReportWarningProps) => {
  const inProgressMeetings = meetings.filter(meeting => meeting.status === 'in_progress')

  if (inProgressMeetings.length === 0) return null

  const isSingleMeeting = meetings.length === 1

  const title = isSingleMeeting
    ? 'This meeting is still in progress'
    : `${inProgressMeetings.length} of ${meetings.length} meetings are still in progress`

  const description = isSingleMeeting
    ? "It hasn't been marked as finished, so the report may be missing notes."
    : "They haven't been marked as finished, so those reports may be missing notes."

  return (
    <Alert className='border-amber-300 bg-amber-50 text-amber-900 [&>svg]:text-amber-600'>
      <AlertTriangle className='w-4 h-4' />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  )
}

export default InProgressReportWarning
