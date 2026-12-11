import { useCallback, useEffect, useRef, useState } from 'react'
import type { StudentData } from '@/api/monthlymeetings'
import { useSaveStudentUpdate } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'

const AUTOSAVE_DELAY_MS = 1000

// Once the mutation's own quick retries have failed, try again this often while the page is open
const RETRY_DELAY_MS = 10_000

type StudentEntry = StudentData[string]

const toComparableEntry = (entry: StudentEntry | undefined) =>
  JSON.stringify({
    sessions_attended: entry?.sessions_attended ?? null,
    sessions_absent: entry?.sessions_absent ?? null,
    meeting_notes: entry?.meeting_notes ?? '',
  })

export const useStudentEntryAutosave = (
  meetingId: string | undefined,
  studentData: StudentData
) => {
  const { mutateAsync: saveStudentUpdate } = useSaveStudentUpdate()

  const latestStudentDataRef = useRef(studentData)
  latestStudentDataRef.current = studentData

  const lastSentRef = useRef<Record<string, string>>({})

  // Each student's waiting save: the typing countdown, or the pause before a retry
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const previousStudentDataRef = useRef(studentData)

  // Students with a save on its way to the server, and students who changed again
  // while that save was still running
  const studentsBeingSavedRef = useRef(new Set<string>())
  const studentsToSaveAgainRef = useRef(new Set<string>())

  // Students whose latest save failed. They're retried until it goes through.
  const failedStudentsRef = useRef(new Set<string>())

  // Retries stop once the page is gone, so a save that keeps failing can't loop in the background
  const isMountedRef = useRef(false)

  // Copies of the refs above as state, so the page re-renders to show the save status
  const [isSaving, setIsSaving] = useState(false)
  const [hasFailedSave, setHasFailedSave] = useState(false)

  const refreshSaveStatus = useCallback(() => {
    const hasWaitingSave = Object.keys(timersRef.current).length > 0
    const hasSaveInFlight = studentsBeingSavedRef.current.size > 0

    setIsSaving(hasWaitingSave || hasSaveInFlight)
    setHasFailedSave(failedStudentsRef.current.size > 0)
  }, [])

  const saveStudentNow = useCallback(
    (studentId: string) => {
      clearTimeout(timersRef.current[studentId])
      delete timersRef.current[studentId]

      if (!meetingId) return

      // One save per student at a time, so an older save can't land after a newer one.
      // The newer change goes out as soon as the current save finishes.
      if (studentsBeingSavedRef.current.has(studentId)) {
        studentsToSaveAgainRef.current.add(studentId)
        return
      }

      const entry = latestStudentDataRef.current[studentId]
      const comparableEntry = toComparableEntry(entry)

      if (comparableEntry === lastSentRef.current[studentId]) {
        refreshSaveStatus()
        return
      }

      lastSentRef.current[studentId] = comparableEntry
      studentsBeingSavedRef.current.add(studentId)
      refreshSaveStatus()

      // mutateAsync, not mutate: its promise settles even after the page unmounts,
      // while mutate's per-call callbacks are skipped once the page has unmounted
      saveStudentUpdate({
        monthly_meeting_id: meetingId,
        student_id: studentId,
        sessions_attended: entry?.sessions_attended ?? null,
        sessions_absent: entry?.sessions_absent ?? null,
        meeting_notes: entry?.meeting_notes ?? null,
      })
        .then(() => {
          failedStudentsRef.current.delete(studentId)
        })
        .catch(() => {
          // Forget this attempt so it's sent again. Nothing newer can have been sent meanwhile,
          // because only one save per student runs at a time. The mutation's onError logs the error.
          delete lastSentRef.current[studentId]
          failedStudentsRef.current.add(studentId)
        })
        .finally(() => {
          studentsBeingSavedRef.current.delete(studentId)

          const changedWhileSaving = studentsToSaveAgainRef.current.has(studentId)
          studentsToSaveAgainRef.current.delete(studentId)

          const shouldRetry = failedStudentsRef.current.has(studentId) && isMountedRef.current

          if (changedWhileSaving) {
            saveStudentNow(studentId)
          } else if (shouldRetry) {
            timersRef.current[studentId] = setTimeout(
              () => saveStudentNow(studentId),
              RETRY_DELAY_MS
            )
          }

          refreshSaveStatus()
        })
    },
    [meetingId, saveStudentUpdate, refreshSaveStatus]
  )

  const markStudentsAsSaved = useCallback((savedStudentData: StudentData) => {
    lastSentRef.current = {}

    Object.entries(savedStudentData).forEach(([studentId, entry]) => {
      lastSentRef.current[studentId] = toComparableEntry(entry)
    })

    previousStudentDataRef.current = savedStudentData
  }, [])

  // Sends every waiting save right away: typing countdowns and pending retries alike
  const flushPendingSaves = useCallback(() => {
    Object.keys(timersRef.current).forEach(studentId => saveStudentNow(studentId))
  }, [saveStudentNow])

  // Reads the refs at the moment it's called (e.g. while the tab is closing), so it's never stale
  const hasUnsavedChanges = useCallback(() => {
    const hasWaitingSave = Object.keys(timersRef.current).length > 0
    const hasSaveInFlight = studentsBeingSavedRef.current.size > 0
    const hasFailed = failedStudentsRef.current.size > 0

    return hasWaitingSave || hasSaveInFlight || hasFailed
  }, [])

  // Start (or restart) the countdown for each student whose entry changed in this render
  useEffect(() => {
    const previousStudentData = previousStudentDataRef.current
    previousStudentDataRef.current = studentData

    Object.keys(studentData).forEach(studentId => {
      // The pop-up only replaces the entry it edits, so the same reference means unchanged
      if (studentData[studentId] === previousStudentData[studentId]) return

      clearTimeout(timersRef.current[studentId])
      timersRef.current[studentId] = setTimeout(() => saveStudentNow(studentId), AUTOSAVE_DELAY_MS)
    })

    refreshSaveStatus()
  }, [studentData, saveStudentNow, refreshSaveStatus])

  // Leaving the page by any route unmounts it: send every pending save right away
  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
      flushPendingSaves()
    }
  }, [flushPendingSaves])

  return {
    saveStudentNow,
    markStudentsAsSaved,
    flushPendingSaves,
    hasUnsavedChanges,
    isSaving,
    hasFailedSave,
  }
}
