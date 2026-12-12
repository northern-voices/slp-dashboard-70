import { Loader2 } from 'lucide-react'
import type { MeetingStatus } from '@/api/monthlymeetings'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import MeetingStatusBadge from '@/components/monthly-meetings/MeetingStatusBadge'
import { useSetMeetingStatus } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'
import { useToast } from '@/hooks/use-toast'

interface MeetingStatusSelectProps {
  meetingId: string
  status: MeetingStatus
}

const MEETING_STATUS_OPTIONS: { value: MeetingStatus; label: string }[] = [
  { value: 'in_progress', label: 'In progress' },
  { value: 'complete', label: 'Complete' },
]

const isMeetingStatus = (value: string): value is MeetingStatus =>
  value === 'in_progress' || value === 'complete'

// Lets users change status straight from a list. No form is open here, so there are no
// pending saves to wait for. The Edit page's Finish button handles that case itself.
// Styled like the inline Program/Result selectors in ScreeningsTable.
const MeetingStatusSelect = ({ meetingId, status }: MeetingStatusSelectProps) => {
  const { toast } = useToast()
  const { mutateAsync: setMeetingStatus, isPending: isUpdatingStatus } = useSetMeetingStatus()

  const changeStatus = async (selectedValue: string) => {
    // Select hands back a plain string, so confirm it's one of our two statuses
    if (!isMeetingStatus(selectedValue)) return
    if (selectedValue === status) return

    try {
      await setMeetingStatus({ id: meetingId, status: selectedValue })
    } catch {
      toast({
        title: "Couldn't change the meeting status",
        description: 'Please try again.',
        variant: 'destructive',
      })
      return
    }

    const successTitle =
      selectedValue === 'complete' ? 'Meeting marked as complete' : 'Meeting marked as in progress'
    toast({ title: successTitle })
  }

  return (
    <Select value={status} onValueChange={changeStatus} disabled={isUpdatingStatus}>
      <SelectTrigger
        aria-label='Change meeting status'
        className='w-auto h-8 gap-1 p-0 border-none hover:bg-transparent focus:ring-0'>
        <SelectValue placeholder='Select status'>
          <div className='flex items-center gap-2'>
            {isUpdatingStatus && <Loader2 className='w-3 h-3 text-blue-600 animate-spin' />}
            <MeetingStatusBadge status={status} showWhenComplete />
          </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {MEETING_STATUS_OPTIONS.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default MeetingStatusSelect
