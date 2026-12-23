type SchoolId = string | null | undefined
type OptionalId = string | null | undefined

const REPORTS_BASE = '/speech-screening-reports'

const schoolPath = (schoolId: SchoolId, subPath = ''): string => {
  if (!schoolId) {
    return subPath || '/'
  }

  return `/school/${schoolId}${subPath}`
}

const withOptionalId = (basePath: string, id: OptionalId): string => {
  if (!id) {
    return basePath
  }

  return `${basePath}/${id}`
}

export const paths = {
  dashboard: (schoolId: SchoolId) => schoolPath(schoolId),
  students: (schoolId: SchoolId) => schoolPath(schoolId, '/students'),
  studentProfile: (schoolId: SchoolId, studentId: string) =>
    schoolPath(schoolId, `/students/${studentId}`),
  consent: (schoolId: SchoolId) => schoolPath(schoolId, '/consent'),

  speech: {
    screenings: (schoolId: SchoolId) => schoolPath(schoolId, '/speech/screenings'),
    screeningCreate: (schoolId: SchoolId, studentId?: OptionalId) =>
      schoolPath(schoolId, withOptionalId('/speech/screenings/new', studentId)),
    screeningEdit: (schoolId: SchoolId, screeningId: string) =>
      schoolPath(schoolId, `/speech/screenings/${screeningId}/edit`),
    rescreening: (schoolId: SchoolId, studentId?: OptionalId) =>
      schoolPath(schoolId, withOptionalId(`/speech/rescreening`, studentId)),
    caseload: (schoolId: SchoolId) => schoolPath(schoolId, '/caseload'),
    meetings: (schoolId: SchoolId) => schoolPath(schoolId, '/monthly-meetings'),
    meetingCreate: (schoolId: SchoolId) => schoolPath(schoolId, '/monthly-meetings/create'),
    meetingEdit: (schoolId: SchoolId, meetingId: string) =>
      schoolPath(schoolId, `/monthly-meetings/edit/${meetingId}`),
  },

  hearing: {
    screenings: (schoolId: SchoolId) => schoolPath(schoolId, '/hearing/screenings'),
    screeningCreate: (schoolId: SchoolId, studentId?: OptionalId) =>
      schoolPath(schoolId, withOptionalId('/hearing/screenings/new', studentId)),
    screeningEdit: (schoolId: SchoolId, screeningId: string) =>
      schoolPath(schoolId, `/hearing/screenings/${screeningId}/edit`),
  },

  compass: {
    profiles: (schoolId: SchoolId) => schoolPath(schoolId, '/compass/profiles'),
    profileCreate: (schoolId: SchoolId) => schoolPath(schoolId, '/compass/profiles/new'),
    profileDetail: (schoolId: SchoolId, profileId: string) =>
      schoolPath(schoolId, `/compass/profiles/${profileId}`),
  },

  reports: {
    hub: (schoolId: SchoolId) => schoolPath(schoolId, REPORTS_BASE),
    speech: (schoolId: SchoolId) => schoolPath(schoolId, `${REPORTS_BASE}/speech`),
    hearing: (schoolId: SchoolId) => schoolPath(schoolId, `${REPORTS_BASE}/hearing`),
    schoolWideSpeech: (schoolId: SchoolId) =>
      schoolPath(schoolId, `${REPORTS_BASE}/school-wide-speech`),
    schoolWideHearing: (schoolId: SchoolId) =>
      schoolPath(schoolId, `${REPORTS_BASE}/school-wide-hearing`),
    goalSheets: (schoolId: SchoolId) => schoolPath(schoolId, `${REPORTS_BASE}/goal-sheets`),
    schoolWideGoalSheet: (schoolId: SchoolId) =>
      schoolPath(schoolId, `${REPORTS_BASE}/school-wide-goal-sheets`),
    customGoalSheets: (schoolId: SchoolId) =>
      schoolPath(schoolId, `${REPORTS_BASE}/customizable-goal-sheets`),
    customGoalSheetsCreate: (schoolId: SchoolId, studentId?: OptionalId) => {
      const createPath = schoolPath(schoolId, `${REPORTS_BASE}/customizable-goal-sheets/new`)

      if (!studentId) {
        return createPath
      }

      return `${createPath}?studentId=${studentId}`
    },
    customGoalSheetDetail: (schoolId: SchoolId, sheetId: string) =>
      schoolPath(schoolId, `${REPORTS_BASE}/customizable-goal-sheets/${sheetId}`),
  },
}
