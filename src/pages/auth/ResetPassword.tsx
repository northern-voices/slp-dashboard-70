import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import AuthLayout from '@/components/auth/AuthLayout'
import AuthFormField from '@/components/auth/AuthFormField'
import PasswordStrengthIndicator from '@/components/auth/PasswordStrengthIndicator'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

const ResetPassword = () => {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { updatePassword } = useAuth()

  const [isLoading, setIsLoading] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [token, setToken] = useState<string | null>(null)
  const [totpFactorId, setTotpFactorId] = useState<string | null>(null)
  const [authenticatorCode, setAuthenticatorCode] = useState('')

  // Derived from totpFactorId so the two can never disagree
  const needsAuthenticatorCode = totpFactorId !== null

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setToken(session?.access_token ?? null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Supabase blocks password changes for accounts with an authenticator app until its
  // code is verified in this session, so find out up front whether we need to ask for it
  useEffect(() => {
    if (!token) return

    const findAuthenticatorFactor = async () => {
      const { data, error } = await supabase.auth.mfa.listFactors()

      if (error) {
        console.error('Failed to check for an authenticator app:', error)

        toast({
          title: 'Could not check your account security settings',
          description: 'Please reload the page or request a new reset link.',
          variant: 'destructive',
        })

        return
      }

      // data.totp only includes verified authenticator apps
      const verifiedAuthenticator = data.totp[0]

      if (verifiedAuthenticator) {
        setTotpFactorId(verifiedAuthenticator.id)
      }
    }

    findAuthenticatorFactor()
  }, [token, toast])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!password) newErrors.password = 'Password is required'
    if (password.length < 8) newErrors.password = 'Password must be at least 8 characters'
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    if (needsAuthenticatorCode && authenticatorCode.length !== 6) {
      newErrors.authenticatorCode = 'Enter the 6-digit code from your authenticator app'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !token) return

    setIsLoading(true)
    try {
      if (needsAuthenticatorCode) {
        // The reset link only gives an AAL1 session; verifying the code raises it to AAL2,
        // which Supabase requires before it will accept a password change
        const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
          factorId: totpFactorId,
          code: authenticatorCode,
        })

        if (verifyError) {
          console.error('Authenticator code verification failed:', verifyError)
          setAuthenticatorCode('')
          setErrors({
            authenticatorCode: 'That code didn’t work. Check your authenticator app and try again.',
          })
          return
        }

        // Session is AAL2 now, so if the password update below fails (e.g. too weak),
        // the retry shouldn't ask for a second code
        setTotpFactorId(null)
      }

      await updatePassword(token, password)
      toast({
        title: 'Password updated successfully',
        description: 'You can now sign in with your new password.',
      })
      navigate('/auth/login')
    } catch (error) {
      console.error('Password reset error:', error)
      let errorMessage = 'The reset link may be expired. Please request a new one.'

      if (error instanceof Error) {
        errorMessage = error.message
      }

      toast({
        title: 'Failed to update password',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <AuthLayout title='Invalid Reset Link' subtitle='Please request a new password reset link'>
        <div className='text-center space-y-4'>
          <Button onClick={() => navigate('/auth/forgot-password')} className='w-full'>
            Request New Reset Link
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title='Set New Password' subtitle='Choose a strong password for your account'>
      <form onSubmit={handleSubmit} className='space-y-6'>
        <AuthFormField
          label='New Password'
          type='password'
          placeholder='Enter your new password'
          value={password}
          onChange={setPassword}
          error={errors.password}
          required
        />

        <PasswordStrengthIndicator password={password} />

        <AuthFormField
          label='Confirm New Password'
          type='password'
          placeholder='Confirm your new password'
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={errors.confirmPassword}
          required
        />

        {/* Only accounts with an authenticator app see this field */}
        {needsAuthenticatorCode && (
          <AuthFormField
            label='Authenticator Code'
            placeholder='000000'
            value={authenticatorCode}
            onChange={value => setAuthenticatorCode(value.replace(/\D/g, '').slice(0, 6))}
            error={errors.authenticatorCode}
            required
          />
        )}

        <Button type='submit' className='w-full' disabled={isLoading}>
          {isLoading ? 'Updating Password...' : 'Update Password'}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default ResetPassword
