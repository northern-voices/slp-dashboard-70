import { ChevronDown } from 'lucide-react'
import type { MeetingStatus } from '@/api/monthlymeetings'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import MeetingStatusBadge from '@/components/monthly-meetings/MeetingStatusBadge'
import { useSetMeetingStatus } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'
import { useToast } from '@/hooks/use-toast'

interface MeetingStatusSelectProps {
  meetingId: string
  status: MeetingStatus
}

const isMeetingStatus = (value: string): value is MeetingStatus =>
  value === 'in_progress' || value === 'complete'

// Lets users change status straight from a list. No form is open here, so there are no
// pending saves to wait for. The Edit page's Finish button handles that case itself.
const MeetingStatusSelect = ({ meetingId, status }: MeetingStatusSelectProps) => {
  const { toast } = useToast()
  const { mutateAsync: setMeetingStatus, isPending: isUpdatingStatus } = useSetMeetingStatus()

  const changeStatus = async (selectedValue: string) => {
    // Radix hands back a plain string, so confirm it's one of our two statuses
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
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isUpdatingStatus}
        aria-label='Change meeting status'
        className='inline-flex items-center gap-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50'>
        <MeetingStatusBadge status={status} showWhenComplete />
        <ChevronDown className='w-3.5 h-3.5 text-gray-500' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='bg-white'>
        <DropdownMenuRadioGroup value={status} onValueChange={changeStatus}>
          <DropdownMenuRadioItem value='in_progress'>
            <MeetingStatusBadge status='in_progress' />
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='complete'>
            <MeetingStatusBadge status='complete' showWhenComplete />
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default MeetingStatusSelect
