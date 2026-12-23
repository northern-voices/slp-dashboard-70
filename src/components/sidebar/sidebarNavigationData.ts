import React from 'react'
import {
  Home,
  BarChart3,
  Building2,
  GraduationCap,
  HandHeart,
  Stethoscope,
  Ear,
  ClipboardList,
  ShieldCheck,
  FileText,
  Compass,
} from 'lucide-react'
import { Location } from 'react-router-dom'
import { LucideIcon } from 'lucide-react'
import DashboardSkeleton from '@/components/skeletons/DashboardSkeleton'
import StudentsSkeleton from '@/components/skeletons/StudentsSkeleton'
import HearingScreeningsSkeleton from '@/components/skeletons/HearingScreeningsSkeleton'
import MonthlyMeetingsSkeleton from '@/components/skeletons/MonthlyMeetingsSkeleton'
import ScreeningsSkeleton from '@/components/skeletons/ScreeningsSkeleton'
import ReportsSkeleton from '@/components/skeletons/ReportsSkeleton'
import CaseloadSkeleton from '../skeletons/CaseloadSkeleton'
import { canAccessCompass } from '@/lib/compassAccess'
import { canUseProgram, ProgramKey } from '@/constants/programs'
import { paths } from '@/lib/paths'

export interface NavigationItem {
  title: string
  url: string
  icon: LucideIcon
  isActive?: boolean
  skeleton?: React.ComponentType
}

export interface NavigationGroup {
  label: string
  program?: ProgramKey
  items: NavigationItem[]
}

export const getNavGroupStorageKey = (groupLabel: string): string => {
  return `navGroupOpen_${groupLabel}`
}

export const getNavigationGroups = (
  location: Location,
  userRole: string | null,
  userProfile: Record<string, unknown> | null,
  currentSchool?: { id: string; name?: string } | null
): NavigationGroup[] => {
  const schoolId = currentSchool?.id
  const userId = userProfile?.id
  const isCompassHidden = typeof userId !== 'string' || !canAccessCompass(userId)

  const isCurrentPage = (url: string): boolean => location.pathname === url

  const isWithinSection = (url: string): boolean => location.pathname.startsWith(url)

  const overviewItems: NavigationItem[] = [
    {
      title: 'Dashboard',
      url: paths.dashboard(schoolId),
      icon: Home,
      isActive: isCurrentPage(paths.dashboard(schoolId)),
      skeleton: DashboardSkeleton,
    },
    {
      title: 'Student Profiles',
      url: paths.students(schoolId),
      icon: GraduationCap,
      isActive: isWithinSection(paths.students(schoolId)),
      skeleton: StudentsSkeleton,
    },
    {
      title: 'Consent',
      url: paths.consent(schoolId),
      icon: ShieldCheck,
      isActive: isWithinSection(paths.consent(schoolId)),
      skeleton: CaseloadSkeleton,
    },
    {
      title: 'Reports',
      url: paths.reports.hub(schoolId),
      icon: BarChart3,
      isActive: isWithinSection(paths.reports.hub(schoolId)),
      skeleton: ReportsSkeleton,
    },
    // {
    //   title: 'Documents',
    //   url: useSchoolRoutes ? `/school/${currentSchool.id}/documents` : '/documents',
    //   icon: FileText,
    //   isActive:
    //     location.pathname === '/documents' ||
    //     (useSchoolRoutes && location.pathname.startsWith(`/school/${currentSchool.id}/documents`)),
    //   skeleton: CaseloadSkeleton,
    // },
    // {
    //   title: 'School Support',
    //   url: useSchoolRoutes ? `/school/${currentSchool.id}/school-support` : '/school-support',
    //   icon: HandHeart,
    //   isActive:
    //     location.pathname.startsWith('/school-support') ||
    //     (useSchoolRoutes &&
    //       location.pathname.startsWith(`/school/${currentSchool.id}/school-support`)),
    // },
  ]

  const speechItems: NavigationItem[] = [
    {
      title: 'Screenings',
      url: paths.speech.screenings(schoolId),
      icon: Stethoscope,
      isActive: isWithinSection(paths.speech.screenings(schoolId)),
      skeleton: ScreeningsSkeleton,
    },
    {
      title: 'Caseload',
      url: paths.speech.caseload(schoolId),
      icon: ClipboardList,
      isActive: isWithinSection(paths.speech.caseload(schoolId)),
      skeleton: CaseloadSkeleton,
    },
    {
      title: 'Meetings',
      url: paths.speech.meetings(schoolId),
      icon: Building2,
      isActive: isWithinSection(paths.speech.meetings(schoolId)),
      skeleton: MonthlyMeetingsSkeleton,
    },
  ]

  const hearingItems: NavigationItem[] = [
    {
      title: 'Screenings',
      url: paths.hearing.screenings(schoolId),
      icon: Ear,
      isActive: isWithinSection(paths.hearing.screenings(schoolId)),
      skeleton: HearingScreeningsSkeleton,
    },
  ]

  const compassItems: NavigationItem[] = [
    {
      title: 'Profiles',
      url: paths.compass.profiles(schoolId),
      icon: Compass,
      isActive: isWithinSection(paths.compass.profiles(schoolId)),
      skeleton: CaseloadSkeleton,
    },
  ]

  const allGroups: NavigationGroup[] = [
    { label: 'Overview', items: overviewItems },
    { label: 'Speech', program: 'speech', items: speechItems },
    { label: 'Hearing', program: 'hearing', items: hearingItems },
    { label: 'Compass', program: 'compass', items: compassItems },
  ]

  const visibleGroups = allGroups.filter(group => {
    if (!group.program) {
      return true
    }

    if (group.program === 'compass' && isCompassHidden) {
      return false
    }

    return canUseProgram(group.program, userRole)
  })

  return visibleGroups
}
