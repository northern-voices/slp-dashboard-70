type SchoolId = string | null | undefined

const schoolPath = (schoolId: SchoolId, subPath = ''): string => {
  if (!schoolId) {
    return subPath || '/'
  }

  return `/school/${schoolId}${subPath}`
}

export const paths = {
  dashboard: (schoolId: SchoolId) => schoolPath(schoolId),
  students: (schoolId: SchoolId) => schoolPath(schoolId, '/students'),
  consent: (schoolId: SchoolId) => schoolPath(schoolId, '/consent'),
  reports: (schoolId: SchoolId) => schoolPath(schoolId, '/speech-screening-reports'),

  speech: {
    screenings: (schoolId: SchoolId) => schoolPath(schoolId, '/screenings'),
    caseload: (schoolId: SchoolId) => schoolPath(schoolId, '/caseload'),
    meetings: (schoolId: SchoolId) => schoolPath(schoolId, '/monthly-meetings'),
    meetingCreate: (schoolId: SchoolId) => schoolPath(schoolId, '/monthly-meetings/create'),
    meetingEdit: (schoolId: SchoolId, meetingId: string) =>
      schoolPath(schoolId, `/monthly-meetings/edit/${meetingId}`),
  },

  hearing: {
    screenings: (schoolId: SchoolId) => schoolPath(schoolId, '/screenings/hearing'),
  },

  compass: {
    profiles: (schoolId: SchoolId) => schoolPath(schoolId, '/compass-profiles'),
    profileCreate: (schoolId: SchoolId) => schoolPath(schoolId, '/compass-profiles/new'),
    profileDetail: (schoolId: SchoolId, profileId: string) =>
      schoolPath(schoolId, `/compass-profiles/${profileId}`),
  },
}
