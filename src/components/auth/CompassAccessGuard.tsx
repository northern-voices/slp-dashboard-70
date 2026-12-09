import { Navigate } from 'react-router-dom'
import { useOrganization } from '@/contexts/OrganizationContext'
import { canAccessCompass } from '@/lib/compassAccess'

interface CompassAccessGuardProps {
  children: React.ReactNode
}
