import { UserRole } from '@/types/database'

export type ProgramKey = 'speech' | 'hearing' | 'compass'

export const PROGRAM_ROLES: Record<ProgramKey, UserRole[]> = {
  speech: ['admin', 'super_admin', 'slp'],
  hearing: ['admin', 'super_admin', 'hearing_technician'],
  compass: ['admin', 'super_admin', 'slp'],
}

export const canUseProgram = (program: ProgramKey, role: string | null): boolean => {
  if (!role) {
    return false
  }

  return PROGRAM_ROLES[program].some(allowedRole => allowedRole === role)
}
