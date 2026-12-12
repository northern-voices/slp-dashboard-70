import { MonthlyMeeting, type MeetingStatus } from '@/api/monthlymeetings'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ResponsiveTableRow, TableCell } from '@/components/ui/responsive-table'
import { CheckCircle2, Eye, Mail, MoreHorizontal, RotateCcw, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { parseDateSafely } from '@/utils/dateUtils'
import MeetingStatusBadge from '@/components/monthly-meetings/MeetingStatusBadge'
import { useSetMeetingStatus } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'
import { useToast } from '@/hooks/use-toast'

interface MonthlyMeetingTableRowProps {
  meeting: MonthlyMeeting
  isSelected: boolean
  onSelect: (meeting: MonthlyMeeting, checked: boolean) => void
  onViewDetails: (meeting: MonthlyMeeting) => void
  onSendReport: (meeting: MonthlyMeeting) => void
  onDelete: (meeting: MonthlyMeeting) => void
}

const MonthlyMeetingTableRow = ({
  meeting,
  isSelected,
  onSelect,
  onViewDetails,
  onSendReport,
  onDelete,
}: MonthlyMeetingTableRowProps) => {
  // Attendees are optional, so show 'N/A' like the facilitator does instead of a blank
  const attendeesText = meeting.attendees.length > 0 ? meeting.attendees.join(', ') : 'N/A'

  const { toast } = useToast()
  const { mutateAsync: setMeetingStatus, isPending: isUpdatingStatus } = useSetMeetingStatus()

  const isMeetingComplete = meeting.status === 'complete'

  // From the list there are no unsaved edits to flush, so switching status is safe here.
  // The Edit page has its own Finish button that waits for pending saves first.
  const toggleMeetingStatus = async () => {
    const newStatus: MeetingStatus = isMeetingComplete ? 'in_progress' : 'complete'

    try {
      await setMeetingStatus({ id: meeting.id, status: newStatus })
    } catch {
      toast({
        title: "Couldn't change the meeting status",
        description: 'Please try again.',
        variant: 'destructive',
      })
      return
    }

    const successTitle = isMeetingComplete
      ? 'Meeting marked as in progress'
      : 'Meeting marked as complete'
    toast({ title: successTitle })
  }

  const menuItems = (
    <DropdownMenuContent align='end' className='bg-white'>
      <DropdownMenuItem onClick={() => onViewDetails(meeting)}>
        <Eye className='w-4 h-4 mr-2' />
        View Details
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onSendReport(meeting)}>
        <Mail className='w-4 h-4 mr-2' />
        Send Report
      </DropdownMenuItem>
      <DropdownMenuItem onClick={toggleMeetingStatus} disabled={isUpdatingStatus}>
        {isMeetingComplete ? (
          <>
            <RotateCcw className='w-4 h-4 mr-2' />
            Mark as in progress
          </>
        ) : (
          <>
            <CheckCircle2 className='w-4 h-4 mr-2' />
            Mark as complete
          </>
        )}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem className='text-red-600' onClick={() => onDelete(meeting)}>
        <Trash2 className='w-4 h-4 mr-2' />
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  )

  return (
    <ResponsiveTableRow
      mobileCardContent={
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Checkbox
                checked={isSelected}
                onCheckedChange={checked => onSelect(meeting, checked as boolean)}
              />
              <h3 className='font-medium'>{meeting.meeting_title}</h3>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm'>
                  <MoreHorizontal className='w-4 h-4' />
                </Button>
              </DropdownMenuTrigger>
              {menuItems}
            </DropdownMenu>
          </div>
          <div className='text-sm text-gray-600 space-y-1'>
            <p>
              <span className='font-medium'>Date:</span>{' '}
              {format(parseDateSafely(meeting.meeting_date), 'MMM d, yyyy')}
            </p>
            <p className='flex items-center gap-1'>
              <span className='font-medium'>Status:</span>
              <MeetingStatusBadge status={meeting.status} showWhenComplete />
            </p>
            <p>
              <span className='font-medium'>Attendees:</span> {attendeesText}
            </p>
            <p>
              <span className='font-medium'>Facilitator:</span>{' '}
              {meeting.facilitator
                ? `${meeting.facilitator.first_name} ${meeting.facilitator.last_name}`
                : 'N/A'}
            </p>
          </div>
        </div>
      }>
      <TableCell>
        <Checkbox
          className='mt-1.5'
          checked={isSelected}
          onCheckedChange={checked => onSelect(meeting, checked as boolean)}
        />
      </TableCell>
      <TableCell className='max-w-0'>
        <div className='font-medium text-base truncate' title={meeting.meeting_title}>
          {meeting.meeting_title}
        </div>
      </TableCell>

      <TableCell className='max-w-0'>
        <div
          className='truncate'
          title={format(parseDateSafely(meeting.meeting_date), 'MMM d, yyyy')}>
          {format(parseDateSafely(meeting.meeting_date), 'MMM d, yyyy')}
        </div>
      </TableCell>
      <TableCell>
        <MeetingStatusBadge status={meeting.status} showWhenComplete />
      </TableCell>
      <TableCell className='max-w-0'>
        <div className='truncate' title={attendeesText}>
          {attendeesText}
        </div>
      </TableCell>
      <TableCell className='max-w-0'>
        <div className='truncate'>
          {meeting.facilitator
            ? `${meeting.facilitator.first_name} ${meeting.facilitator.last_name}`
            : 'N/A'}
        </div>
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='sm'>
              <MoreHorizontal className='w-4 h-4' />
            </Button>
          </DropdownMenuTrigger>
          {menuItems}
        </DropdownMenu>
      </TableCell>
    </ResponsiveTableRow>
  )
}

export default MonthlyMeetingTableRow
