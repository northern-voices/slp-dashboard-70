import { useCallback, useEffect, useRef, useState } from 'react'
import type { MonthlyMeetingFields } from '@/api/monthlymeetings'
import { useUpdateMeetingFields } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'

const AUTOSAVE_DELAY_MS = 1000

// Once the mutation's own quick retries have failed, try again this often while the page is open
const RETRY_DELAY_MS = 10_000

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
  const { mutateAsync: updateMeetingFields } = useUpdateMeetingFields()

  const latestFormValuesRef = useRef(formValues)
  latestFormValuesRef.current = formValues

  // Nothing is saved until the saved meeting is in the form. Otherwise the form's empty
  // starting values could be saved over the real meeting while it's still loading.
  const hasLoadedRef = useRef(false)

  // The last value sent (or loaded) for each field, as a string so arrays compare by content
  const lastSentRef = useRef<Partial<Record<SavableField, string>>>({})

  // The waiting save: the typing countdown, or the pause before a retry
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  // One save at a time, so an older save can't land after a newer one
  const isSaveInFlightRef = useRef(false)
  const shouldSaveAgainRef = useRef(false)

  const hasFailedSaveRef = useRef(false)

  // Retries stop once the page is gone, so a save that keeps failing can't loop in the background
  const isMountedRef = useRef(false)

  // Copies of the refs above as state, so the page re-renders to show the save status
  const [isSaving, setIsSaving] = useState(false)
  const [hasFailedSave, setHasFailedSave] = useState(false)

  const refreshSaveStatus = useCallback(() => {
    const hasWaitingSave = timerRef.current !== undefined

    setIsSaving(hasWaitingSave || isSaveInFlightRef.current)
    setHasFailedSave(hasFailedSaveRef.current)
  }, [])

  // Fields whose current value differs from the last value sent (or loaded)
  const getChangedEntries = useCallback(() => {
    const savableFields = toSavableFields(latestFormValuesRef.current)

    return Object.entries(savableFields).filter(
      ([fieldName, value]) =>
        JSON.stringify(value) !== lastSentRef.current[fieldName as SavableField]
    )
  }, [])

  const saveFieldsNow = useCallback(() => {
    clearTimeout(timerRef.current)
    timerRef.current = undefined

    if (!meetingId || !hasLoadedRef.current) {
      refreshSaveStatus()
      return
    }

    // The newer values go out as soon as the current save finishes
    if (isSaveInFlightRef.current) {
      shouldSaveAgainRef.current = true
      return
    }

    const changedEntries = getChangedEntries()

    if (changedEntries.length === 0) {
      refreshSaveStatus()
      return
    }

    changedEntries.forEach(([fieldName, value]) => {
      lastSentRef.current[fieldName as SavableField] = JSON.stringify(value)
    })

    const changedFields = Object.fromEntries(changedEntries) as Partial<MonthlyMeetingFields>

    isSaveInFlightRef.current = true
    refreshSaveStatus()

    // mutateAsync, not mutate: its promise settles even after the page unmounts,
    // while mutate's per-call callbacks are skipped once the page has unmounted
    updateMeetingFields({ id: meetingId, fields: changedFields })
      .then(() => {
        hasFailedSaveRef.current = false
      })
      .catch(() => {
        // Forget this attempt so these fields are sent again. Nothing newer can have been sent
        // meanwhile, because only one save runs at a time. The mutation's onError logs the error.
        changedEntries.forEach(([fieldName]) => {
          delete lastSentRef.current[fieldName as SavableField]
        })
        hasFailedSaveRef.current = true
      })
      .finally(() => {
        isSaveInFlightRef.current = false

        const changedWhileSaving = shouldSaveAgainRef.current
        shouldSaveAgainRef.current = false

        const shouldRetry = hasFailedSaveRef.current && isMountedRef.current

        if (changedWhileSaving) {
          saveFieldsNow()
        } else if (shouldRetry) {
          timerRef.current = setTimeout(saveFieldsNow, RETRY_DELAY_MS)
        }

        refreshSaveStatus()
      })
  }, [meetingId, updateMeetingFields, getChangedEntries, refreshSaveStatus])

  // Call right after loading the saved meeting into the form, so those values aren't re-saved
  const markFieldsAsSaved = useCallback((savedValues: MeetingFieldValues) => {
    lastSentRef.current = {}

    Object.entries(toSavableFields(savedValues)).forEach(([fieldName, value]) => {
      lastSentRef.current[fieldName as SavableField] = JSON.stringify(value)
    })

    hasLoadedRef.current = true
  }, [])

  // Reads the refs at the moment it's called (e.g. while the tab is closing), so it's never stale
  const hasUnsavedChanges = useCallback(() => {
    const hasWaitingSave = timerRef.current !== undefined

    return hasWaitingSave || isSaveInFlightRef.current || hasFailedSaveRef.current
  }, [])

  // The form gives us a new object every render, so compare its contents as a string
  const formValuesKey = JSON.stringify(formValues)

  // Restart the countdown whenever a field changes. Values that match what's saved (like the
  // meeting just loading into the form) start no countdown, so the page doesn't show "Saving…".
  useEffect(() => {
    clearTimeout(timerRef.current)
    timerRef.current = undefined

    const hasUnsavedFields = hasLoadedRef.current && getChangedEntries().length > 0

    if (hasUnsavedFields) {
      timerRef.current = setTimeout(saveFieldsNow, AUTOSAVE_DELAY_MS)
    }

    refreshSaveStatus()
  }, [formValuesKey, saveFieldsNow, getChangedEntries, refreshSaveStatus])

  // Leaving the page by any route unmounts it: save any pending change right away
  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
      saveFieldsNow()
    }
  }, [saveFieldsNow])

  return { saveFieldsNow, markFieldsAsSaved, hasUnsavedChanges, isSaving, hasFailedSave }
}
