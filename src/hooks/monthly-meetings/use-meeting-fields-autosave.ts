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

const toSavableFields = (values: MeetingFieldValues): Partial<MonthlyMeetingFields> => {
  const savableFields: Partial<MonthlyMeetingFields> = {
    attendees: values.attendees ?? [],
    facilitator_id: values.facilitator_id || null,
    additional_notes: values.additional_notes?.trim() || null,
    action_plan: values.action_plan?.trim() || null,
  }

  const trimmedTitle = values.meeting_title?.trim()
  if (trimmedTitle) {
    savableFields.meeting_title = trimmedTitle
  }

  if (values.meeting_date) {
    savableFields.meeting_date = values.meeting_date
  }

  return savableFields
}
