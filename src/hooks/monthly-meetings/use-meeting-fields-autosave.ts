import { useCallback, useEffect, useRef } from 'react'
import type { MonthlyMeetingFields } from '@/api/monthlymeetings'
import { useUpdateMeetingFields } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'

const AUTOSAVE_DELAY_MS = 1000

export type MeetingFieldValues = {
  meeting_title: string
  meeting_date: string
  facilitator_id: string
  attendees: string[]
  additional_notes: string
  action_plan: string
}

type SavableField = keyof MonthlyMeetingFields
