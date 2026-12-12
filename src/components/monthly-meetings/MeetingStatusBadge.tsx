import type { MeetingStatus } from '@/api/monthlymeetings'

interface MeetingStatusBadgeProps {
  status: MeetingStatus
  // Lists only flag unfinished meetings, since most meetings are complete and a badge on
  // every row would be noise. The Edit page shows both so the current state is always clear.
  showWhenComplete?: boolean
}

const MeetingStatusBadge = ({ status, showWhenComplete = false }: MeetingStatusBadgeProps) => {
  const isComplete = status === 'complete'

  if (isComplete && !showWhenComplete) return null

  const label = isComplete ? 'Complete' : 'In progress'
  const colorClasses = isComplete ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'

  // Same pill shape as MeetingTypeBadge in src/utils/meetingTypes.tsx
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${colorClasses}`}>
      {label}
    </span>
  )
}

export default MeetingStatusBadge
