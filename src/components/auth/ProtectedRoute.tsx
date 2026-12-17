import { useState, useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { supabase } from '@/lib/supabase'
import { getBrowserStatus } from '@/lib/rememberedBrowser'

interface ProtectedRouteProps {
  children: React.ReactNode
}

function decodeJwtPayload(jwt: string): Record<string, unknown> {
  const payload = jwt.split('.')[1]
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(base64))
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  const [mfaChecked, setMfaChecked] = useState(false)
  const [mfaRedirect, setMfaRedirect] = useState<
    'none' | 'enroll' | 'totp-challenge' | 'email-challenge'
  >('none')

  useEffect(() => {
    setMfaChecked(false)
    setMfaRedirect('none')

    if (!user) {
      setMfaChecked(true)
      return
    }

    Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
      supabase.auth.getSession(),
    ])
      .then(
        async ([
          { data: aal },
          { data: factors },
          {
            data: { session },
          },
        ]) => {
          const {
            data: { user },
          } = await supabase.auth.getUser()

          if (user?.app_metadata?.mfa_exempt === true) {
            return
          }

          const browserStatus = await getBrowserStatus(user.id)
          if (browserStatus === 'remembered') return

          const isBrowserExpired = browserStatus === 'expired'
          const preference = user?.user_metadata?.preferred_mfa ?? 'email'
          const hasFactors = (factors?.totp?.length ?? 0) > 0

          if (preference === 'totp' && hasFactors) {
            const needsAuthenticatorCode = aal?.nextLevel === 'aal2' && aal?.currentLevel !== 'aal2'

            if (isBrowserExpired || needsAuthenticatorCode) {
              setMfaRedirect('totp-challenge')
            }
          } else {
            const sessionId = session
              ? (decodeJwtPayload(session.access_token).session_id as string | undefined)
              : undefined

            const { data: profile } = await supabase
              .from('users')
              .select('email_mfa_verified_session_id')
              .eq('id', user.id)
              .single()

            const emailVerified =
              !!sessionId && profile?.email_mfa_verified_session_id === sessionId

            if (isBrowserExpired || !emailVerified) setMfaRedirect('email-challenge')
          }
        }
      )
      .catch(error => {
        console.error('[ProtectedRoute] MFA check failed:', error)
      })
      .finally(() => setMfaChecked(true))
  }, [user?.id])

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <LoadingSpinner size='lg' />
      </div>
    )
  }

  if (!user) {
    return <Navigate to='/auth/login' state={{ from: location }} replace />
  }

  if (!mfaChecked) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <LoadingSpinner size='lg' />
      </div>
    )
  }

  if (mfaRedirect === 'enroll') {
    return <Navigate to='/auth/mfa/enroll' replace />
  }

  if (mfaRedirect === 'totp-challenge') {
    return <Navigate to='/auth/mfa' state={{ from: location }} replace />
  }

  if (mfaRedirect === 'email-challenge') {
    return <Navigate to='/auth/email-otp' state={{ from: location }} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
