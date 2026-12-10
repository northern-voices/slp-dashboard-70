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
  topics: string
  school_visit_purpose: string
}

type SavableField = keyof MonthlyMeetingFields

const toSavableFields = (values: MeetingFieldValues): Partial<MonthlyMeetingFields> => {
  const savableFields: Partial<MonthlyMeetingFields> = {
    attendees: values.attendees ?? [],
    facilitator_id: values.facilitator_id || null,
    additional_notes: values.additional_notes?.trim() || null,
    action_plan: values.action_plan?.trim() || null,
    topics: values.topics?.trim() || null,
    school_visit_purpose: values.school_visit_purpose?.trim() || null,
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

// Saves the meeting's own fields about a second after typing stops, and anything
// still pending when the page unmounts. Only fields that changed are sent.
export const useMeetingFieldsAutosave = (
  meetingId: string | undefined,
  formValues: MeetingFieldValues
) => {
  const { mutate: updateMeetingFields } = useUpdateMeetingFields()

  const latestFormValuesRef = useRef(formValues)
  latestFormValuesRef.current = formValues

  // Nothing is saved until the saved meeting is in the form. Otherwise the form's empty
  // starting values could be saved over the real meeting while it's still loading.
  const hasLoadedRef = useRef(false)

  // The last value sent (or loaded) for each field, as a string so arrays compare by content
  const lastSentRef = useRef<Partial<Record<SavableField, string>>>({})

  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  const saveFieldsNow = useCallback(() => {
    clearTimeout(timerRef.current)
    timerRef.current = undefined

    if (!meetingId || !hasLoadedRef.current) return

    const savableFields = toSavableFields(latestFormValuesRef.current)

    const changedEntries = Object.entries(savableFields).filter(
      ([fieldName, value]) =>
        JSON.stringify(value) !== lastSentRef.current[fieldName as SavableField]
    )

    if (changedEntries.length === 0) return

    changedEntries.forEach(([fieldName, value]) => {
      lastSentRef.current[fieldName as SavableField] = JSON.stringify(value)
    })

    const changedFields = Object.fromEntries(changedEntries) as Partial<MonthlyMeetingFields>

    updateMeetingFields(
      { id: meetingId, fields: changedFields },
      {
        onError: () => {
          // Forget this attempt so the next change or flush sends these fields again,
          // unless a newer value was already sent in the meantime
          changedEntries.forEach(([fieldName, value]) => {
            const field = fieldName as SavableField
            if (lastSentRef.current[field] === JSON.stringify(value)) {
              delete lastSentRef.current[field]
            }
          })
        },
      }
    )
  }, [meetingId, updateMeetingFields])

  // Call right after loading the saved meeting into the form, so those values aren't re-saved
  const markFieldsAsSaved = useCallback((savedValues: MeetingFieldValues) => {
    lastSentRef.current = {}

    Object.entries(toSavableFields(savedValues)).forEach(([fieldName, value]) => {
      lastSentRef.current[fieldName as SavableField] = JSON.stringify(value)
    })

    hasLoadedRef.current = true
  }, [])

  // The form gives us a new object every render, so compare its contents as a string
  const formValuesKey = JSON.stringify(formValues)

  // Restart the countdown whenever any field's value changes
  useEffect(() => {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(saveFieldsNow, AUTOSAVE_DELAY_MS)
  }, [formValuesKey, saveFieldsNow])

  // Leaving the page by any route unmounts it: save any pending change right away
  useEffect(() => {
    return () => saveFieldsNow()
  }, [saveFieldsNow])

  return { saveFieldsNow, markFieldsAsSaved }
}
