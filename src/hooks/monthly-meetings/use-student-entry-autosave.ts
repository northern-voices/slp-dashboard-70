import { useCallback, useEffect, useRef } from 'react'
import type { StudentData } from '@/api/monthlymeetings'
import { useSaveStudentUpdate } from '@/hooks/monthly-meetings/use-monthly-meetings-mutations'

const AUTOSAVE_DELAY_MS = 1000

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
  const { mutate: saveStudentUpdate } = useSaveStudentUpdate()

  const latestStudentDataRef = useRef(studentData)
  latestStudentDataRef.current = studentData

  const lastSentRef = useRef<Record<string, string>>({})

  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const previousStudentDataRef = useRef(studentData)

  const saveStudentNow = useCallback(
    (studentId: string) => {
      clearTimeout(timersRef.current[studentId])
      delete timersRef.current[studentId]

      if (!meetingId) return

      const entry = latestStudentDataRef.current[studentId]
      const comparableEntry = toComparableEntry(entry)

      if (comparableEntry === lastSentRef.current[studentId]) return

      lastSentRef.current[studentId] = comparableEntry

      saveStudentUpdate(
        {
          monthly_meeting_id: meetingId,
          student_id: studentId,
          sessions_attended: entry?.sessions_attended ?? null,
          sessions_absent: entry?.sessions_absent ?? null,
          meeting_notes: entry?.meeting_notes ?? null,
        },
        {
          onError: () => {
            if (lastSentRef.current[studentId] === comparableEntry) {
              delete lastSentRef.current[studentId]
            }
          },
        }
      )
    },
    [meetingId, saveStudentUpdate]
  )

  const markStudentsAsSaved = useCallback((savedStudentData: StudentData) => {
    lastSentRef.current = {}

    Object.entries(savedStudentData).forEach(([studentId, entry]) => {
      lastSentRef.current[studentId] = toComparableEntry(entry)
    })

    previousStudentDataRef.current = savedStudentData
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
  }, [studentData, saveStudentNow])

  // Leaving the page by any route unmounts it: send every pending save right away
  useEffect(() => {
    const timers = timersRef.current

    return () => {
      Object.keys(timers).forEach(studentId => saveStudentNow(studentId))
    }
  }, [saveStudentNow])

  return { saveStudentNow, markStudentsAsSaved }
}
