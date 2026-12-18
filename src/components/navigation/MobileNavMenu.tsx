import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import SchoolSelector from '@/components/SchoolSelector'
import { getNavigationGroups } from '@/components/sidebar/sidebarNavigationData'
import { SCHOOL_FREE_ROUTES } from '@/constants/app'
import { SLPProfile } from '@/types/database'
import { UserRole } from '@/types/database'
import MobileNavGroup from './MobileNavGroup'

interface MobileNavMenuProps {
  isOpen: boolean
  onClose: () => void
  userRole?: UserRole
  userName?: string
  userProfile?: SLPProfile
}

// Helper component to safely render school selector
const SafeSchoolSelector = ({ userRole }: { userRole: UserRole }) => {
  if (userRole === 'slp') {
    return ''
  } else {
    return <SchoolSelector />
  }
}

const MobileNavMenu = ({
  isOpen,
  onClose,
  userRole = 'slp',
  userName = 'Dr. Sarah Johnson',
  userProfile,
}: MobileNavMenuProps) => {
  const location = useLocation()
  const { logout } = useAuth()
  const { currentOrganization } = useOrganization()
  const { currentSchool } = useCurrentSchool()
  const isSchoolFreeRoute = SCHOOL_FREE_ROUTES.some(route => location.pathname.includes(route))
  const navigationGroups = getNavigationGroups(
    location,
    userRole,
    userProfile as unknown as Record<string, unknown>,
    currentSchool
  )
  const initials = userName
    .split(' ')
    .map(n => n[0])
    .join('')
  const orgInitials =
    currentOrganization?.name
      ?.split(' ')
      .map(n => n[0])
      .join('') || 'ORG'

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'Administrator'
      case 'slp':
      default:
        return 'Speech-Language Pathologist'
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side='left' className='p-0 bg-white w-80'>
        <div className='flex flex-col h-full'>
          {/* Header with user info */}
          <SheetHeader className='p-6 border-b border-gray-100'>
            <div className='flex items-center gap-3'>
              <Avatar className='w-10 h-10'>
                <AvatarFallback className='text-sm font-medium text-gray-700 bg-gray-100'>
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className='flex flex-col items-start'>
                <SheetTitle className='text-sm font-medium text-gray-900'>{userName}</SheetTitle>
                <p className='text-xs text-gray-500'>{getRoleDisplayName(userRole)}</p>
              </div>
            </div>
          </SheetHeader>

          {/* School Selector Section */}
          {isSchoolFreeRoute ? (
            <div className='p-4 border-b border-gray-100'>
              <div className='space-y-2'>
                <label className='block text-sm font-medium text-gray-700'>Organization</label>
                <p className='text-sm text-gray-900 truncate'>{currentOrganization?.name}</p>
              </div>
            </div>
          ) : (
            <div className='p-4 border-b border-gray-100'>
              <div className='space-y-2'>
                <label className='block text-sm font-medium text-gray-700'>
                  {userRole === 'slp' ? 'Select School' : 'Current School'}
                </label>
                <SafeSchoolSelector userRole={userRole} />
              </div>
            </div>
          )}

          {/* Navigation Menu */}
          <div className='flex-1 p-4 overflow-y-auto'>
            <nav className='space-y-6'>
              {navigationGroups.map(group => (
                <MobileNavGroup key={group.label} group={group} onNavigate={onClose} />
              ))}
            </nav>
          </div>

          {/* Footer with quick actions */}
          <div className='p-4 space-y-2 border-t border-gray-100'>
            <div className='flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 min-h-[44px]'>
              <Avatar className='w-5 h-5'>
                <AvatarFallback className='text-xs text-gray-700 bg-gray-100'>
                  {orgInitials}
                </AvatarFallback>
              </Avatar>
              <div className='flex flex-col'>
                <span className='font-medium'>{currentOrganization?.name || 'Organization'}</span>
                <span className='text-xs text-gray-500'>Organization Info</span>
              </div>
            </div>
            <button
              onClick={logout}
              className='flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 w-full text-left min-h-[44px]'>
              <span className='w-5 h-5 text-center'>⏻</span>
              <span>Log out</span>
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default MobileNavMenu
