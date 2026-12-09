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

export interface NavigationItem {
  title: string
  url: string
  icon: LucideIcon
  isActive?: boolean
  skeleton?: React.ComponentType
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

export const getNavigationGroups = (
  location: Location,
  userRole: string | null,
  userProfile: Record<string, unknown> | null,
  currentSchool?: { id: string; name?: string } | null
): NavigationGroup[] => {
  // Determine if we should use school-specific routes
  const useSchoolRoutes = currentSchool && currentSchool.id

  const userId = userProfile?.id
  const isCompassHidden = typeof userId !== 'string' || !canAccessCompass(userId)

  const mainItems: NavigationItem[] = [
    {
      title: 'Dashboard',
      url: useSchoolRoutes ? `/school/${currentSchool.id}` : '/',
      icon: Home,
      isActive:
        location.pathname === '/' ||
        (useSchoolRoutes && location.pathname === `/school/${currentSchool.id}`),
      skeleton: DashboardSkeleton,
    },
    {
      title: 'Student Profiles',
      url: useSchoolRoutes ? `/school/${currentSchool.id}/students` : '/students',
      icon: GraduationCap,
      isActive:
        location.pathname.startsWith('/students') ||
        (useSchoolRoutes && location.pathname.startsWith(`/school/${currentSchool.id}/students`)),
      skeleton: StudentsSkeleton,
    },
    {
      title: 'Speech Screenings',
      url: useSchoolRoutes ? `/school/${currentSchool.id}/screenings` : '/screenings',
      icon: Stethoscope,
      isActive:
        location.pathname === '/screenings' ||
        (useSchoolRoutes && location.pathname === `/school/${currentSchool.id}/screenings`),
      skeleton: ScreeningsSkeleton,
    },
    {
      title: 'Hearing Screenings',
      url: useSchoolRoutes
        ? `/school/${currentSchool.id}/screenings/hearing`
        : '/screenings/hearing',
      icon: Ear,
      isActive:
        location.pathname === '/screenings/hearing' ||
        (useSchoolRoutes && location.pathname === `/school/${currentSchool.id}/screenings/hearing`),
      skeleton: HearingScreeningsSkeleton,
    },
    {
      title: 'Reports',
      url: useSchoolRoutes
        ? `/school/${currentSchool.id}/speech-screening-reports`
        : '/speech-screening-reports',
      icon: BarChart3,
      isActive:
        location.pathname === '/speech-screening-reports' ||
        (useSchoolRoutes &&
          location.pathname.startsWith(`/school/${currentSchool.id}/speech-screening-reports`)),
      skeleton: ReportsSkeleton,
    },
    {
      title: 'Meetings',
      url: useSchoolRoutes ? `/school/${currentSchool.id}/monthly-meetings` : '/monthly-meetings',
      icon: Building2,
      isActive:
        location.pathname === '/monthly-meetings' ||
        (useSchoolRoutes &&
          location.pathname.startsWith(`/school/${currentSchool.id}/monthly-meetings`)),
      skeleton: MonthlyMeetingsSkeleton,
    },
    {
      title: 'Caseload',
      url: useSchoolRoutes ? `/school/${currentSchool.id}/caseload` : '/caseload',
      icon: ClipboardList,
      isActive:
        location.pathname === '/caseload' ||
        (useSchoolRoutes && location.pathname.startsWith(`/school/${currentSchool.id}/caseload`)),

      skeleton: CaseloadSkeleton,
    },
    {
      title: 'Consent',
      url: useSchoolRoutes ? `/school/${currentSchool.id}/consent` : '/consent',
      icon: ShieldCheck,
      isActive:
        location.pathname === '/consent' ||
        (useSchoolRoutes && location.pathname.startsWith(`/school/${currentSchool.id}/consent`)),

      skeleton: CaseloadSkeleton,
    },
    {
      title: 'Compass',
      url: useSchoolRoutes ? `/school/${currentSchool.id}/compass-profiles` : '/compass-profiles',
      icon: Compass,
      isActive:
        location.pathname.startsWith('/compass-profiles') ||
        (useSchoolRoutes &&
          location.pathname.startsWith(`/school/${currentSchool.id}/compass-profiles`)),

      skeleton: CaseloadSkeleton,
    },
    // {
    //   title: 'Documents',
    //   url: useSchoolRoutes ? `/school/${currentSchool.id}/documents` : '/documents',
    //   icon: FileText,
    //   isActive:
    //     location.pathname === '/documents' ||
    //     (useSchoolRoutes &&
    //       location.pathname.startsWith(`/school/${currentSchool.id}/documents`)),
    //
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
  ].filter(
    item =>
      !(userRole === 'hearing_technician' && item.title === 'Speech Screenings') &&
      !(userRole === 'hearing_technician' && item.title === 'Compass') &&
      !(isCompassHidden && item.title === 'Compass') &&
      !(userRole === 'slp' && item.title === 'Hearing Screenings')
  )

  const groups: NavigationGroup[] = [
    {
      label: 'Main Menu',
      items: mainItems,
    },
  ]

  return groups
}
