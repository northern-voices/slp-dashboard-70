import { Navigate } from 'react-router-dom'
import { useOrganization } from '@/contexts/OrganizationContext'
import { canAccessCompass } from '@/lib/compassAccess'

interface CompassAccessGuardProps {
  children: React.ReactNode
}

const CompassAccessGuard = ({ children }: CompassAccessGuardProps) => {
  const { userProfile } = useOrganization()

  if (!canAccessCompass(userProfile?.id)) {
    return <Navigate to='/' replace />
  }

  return <> {children}</>
}

export default CompassAccessGuard
