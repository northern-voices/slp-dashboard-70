type SchoolId = string | null | undefined
type OptionalId = string | null | undefined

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
  reports: (schoolId: SchoolId) => schoolPath(schoolId, '/speech-screening-reports'),

  speech: {
    screenings: (schoolId: SchoolId) => schoolPath(schoolId, '/screenings'),
    screeningCreate: (schoolId: SchoolId, studentId?: OptionalId) =>
      schoolPath(schoolId, withOptionalId('/screening/speech', studentId)),
    screeningEdit: (schoolId: SchoolId, screeningId: string) =>
      schoolPath(schoolId, `/edit-screening/${screeningId}`),
    caseload: (schoolId: SchoolId) => schoolPath(schoolId, '/caseload'),
    meetings: (schoolId: SchoolId) => schoolPath(schoolId, '/monthly-meetings'),
    meetingCreate: (schoolId: SchoolId) => schoolPath(schoolId, '/monthly-meetings/create'),
    meetingEdit: (schoolId: SchoolId, meetingId: string) =>
      schoolPath(schoolId, `/monthly-meetings/edit/${meetingId}`),
  },

  hearing: {
    screenings: (schoolId: SchoolId) => schoolPath(schoolId, '/screenings/hearing'),
    screeningCreate: (schoolId: SchoolId, studentId?: OptionalId) =>
      schoolPath(schoolId, withOptionalId('/screening/hearing', studentId)),
    screeningEdit: (schoolId: SchoolId, screeningId: string) =>
      schoolPath(schoolId, `/edit-hearing-screening/${screeningId}`),
  },

  compass: {
    profiles: (schoolId: SchoolId) => schoolPath(schoolId, '/compass-profiles'),
    profileCreate: (schoolId: SchoolId) => schoolPath(schoolId, '/compass-profiles/new'),
    profileDetail: (schoolId: SchoolId, profileId: string) =>
      schoolPath(schoolId, `/compass-profiles/${profileId}`),
  },
}
