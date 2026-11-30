import type { SLPProfile, Student } from '@/types/database'
import type {
  CompassProfileCreateInput,
  CompassProfileUpdate,
  CompassProfileWithItems,
} from '@/types/compass'

/** '/school/:id/compass-profiles' plus an optional suffix, e.g. '/new' or '/<profileId>' */
export const compassProfilesPath = (schoolId: string | null | undefined, suffix = '') =>
  schoolId ? `/school/${schoolId}/compass-profiles${suffix}` : `/compass-profiles${suffix}`

/**
 * The prefilled snapshot a new profile starts with (blueprint A1: AUTO from the student record,
 * the school, and the signed-in clinician). Every value stays editable on the form.
 */
export const buildCompassCreateInput = (
  student: Student,
  school: { id: string; name: string } | null,
  userProfile: SLPProfile | null
): CompassProfileCreateInput | null => {
  const schoolId = school?.id ?? student.school_id
  if (!schoolId) return null

  const clinicianName = userProfile
    ? `${userProfile.first_name} ${userProfile.last_name}`.trim()
    : ''

  return {
    student_id: student.id,
    school_id: schoolId,
    clinician_id: userProfile?.id ?? null,
    student_name: `${student.first_name} ${student.last_name}`.trim() || null,
    school_name: school?.name ?? null,
    clinician_name: clinicianName || null,
    date_of_birth: student.date_of_birth ? student.date_of_birth.slice(0, 10) : null,
  }
}

/** What every profile-column section receives from the builder */
export interface CompassSectionEditorProps {
  profile: CompassProfileWithItems
  save: (patch: CompassProfileUpdate) => void
}

/** Blank or whitespace-only text is stored as null, so the report can omit it */
export const toNullable = (value: string): string | null => (value.trim() === '' ? null : value)

/**
 * Mirrors the database's delete rule: only the creator or an admin can delete a profile.
 * Used to hide the Delete button; the database still enforces the rule on its own.
 */
export const canDeleteCompassProfile = (
  createdBy: string | null,
  userProfile: SLPProfile | null
): boolean => {
  if (!userProfile) return false
  return (
    createdBy === userProfile.id ||
    userProfile.role === 'admin' ||
    userProfile.role === 'super_admin'
  )
}
