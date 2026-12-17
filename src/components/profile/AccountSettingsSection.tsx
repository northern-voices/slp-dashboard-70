import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useForm } from 'react-hook-form'
import { Lock, Mail, Smartphone, Eye, EyeOff } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

interface PasswordFormData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
  authenticatorCode: string
}

const AccountSettingsSection = () => {
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [preference, setPreference] = useState<'email' | 'totp'>('email')
  const [mfaFactor, setMfaFactor] = useState<{ id: string } | null>(null)
  const [mfaLoading, setMfaLoading] = useState(true)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false)
  const [defaultReportPassword, setDefaultReportPassword] = useState('')
  const [showDefaultReportPassword, setShowDefaultReportPassword] = useState(false)
  const [isLoadingReportPassword, setIsLoadingReportPassword] = useState(true)
  const [isSavingReportPassword, setIsSavingReportPassword] = useState(false)

  const { toast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([supabase.auth.mfa.listFactors(), supabase.auth.getUser()]).then(
      ([
        { data: factors },
        {
          data: { user },
        },
      ]) => {
        setMfaFactor(factors?.totp?.[0] ?? null)
        setPreference(user?.user_metadata?.preferred_mfa ?? 'email')
        setMfaLoading(false)
      }
    )
  }, [])

  useEffect(() => {
    const loadDefaultReportPassword = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('users')
        .select('default_report_password')
        .eq('id', user.id)
        .single()

      setDefaultReportPassword(data?.default_report_password || '')
      setIsLoadingReportPassword(false)
    }

    loadDefaultReportPassword()
  }, [])

  const passwordForm = useForm<PasswordFormData>({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      authenticatorCode: '',
    },
  })

  const onPasswordSubmit = async (data: PasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast({
        title: 'Error',
        description: 'New passwords do not match.',
        variant: 'destructive',
      })
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user?.email) return

    // Verify current password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: data.currentPassword,
    })

    if (signInError) {
      toast({
        title: 'Incorrect password',
        description: 'Your current password is incorrect.',
        variant: 'destructive',
      })

      return
    }

    if (mfaFactor) {
      const { error: codeError } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactor.id,
        code: data.authenticatorCode,
      })

      if (codeError) {
        console.error('[AccountSettings] Authenticator code failed:', codeError)
        passwordForm.setError('authenticatorCode', {
          message: 'That code did not work. Check your authenticator app and try again.',
        })

        return
      }
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: data.newPassword,
    })

    if (updateError) {
      toast({
        title: 'Failed to update password',
        description: updateError.message,
        variant: 'destructive',
      })

      return
    }

    toast({
      title: 'Password updated',
      description: 'Your password has been changed successfully.',
    })

    setShowPasswordForm(false)
    passwordForm.reset()
  }

  const handleSwitchToEmail = async () => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: { preferred_mfa: 'email' },
      })
      if (error) throw error
      toast({
        title: 'Switched to email verification',
        description: 'We will email you a code the next time we need to verify it is you.',
      })
      setPreference('email')
    } catch {
      toast({ title: 'Failed to switch', description: 'Please try again.', variant: 'destructive' })
    }
  }

  const handleSaveDefaultReportPassword = async () => {
    setIsSavingReportPassword(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setIsSavingReportPassword(false)
      return
    }

    const { error } = await supabase.rpc('update_own_default_report_password', {
      new_password: defaultReportPassword,
    })

    setIsSavingReportPassword(false)

    if (error) {
      toast({ title: 'Failed to save', description: error.message, variant: 'destructive' })
      return
    }

    toast({
      title: 'Default report password saved',
      description: 'This will pre-fill the password field whenever you send report.',
    })
  }

  const handleSwitchToTotp = async () => {
    if (mfaFactor) {
      await supabase.auth.updateUser({ data: { preferred_mfa: 'totp' } })
      setPreference('totp')
      toast({
        title: 'Switched to authenticator app',
        description:
          'You will use your authenticator app the next time we need to verify it is you.',
      })
    } else {
      navigate('/auth/mfa/enroll', { state: { returnTo: '/profile?tab=account' } })
    }
  }

  const handleReenroll = async () => {
    if (mfaFactor) {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()

      if (aal?.currentLevel !== 'aal2') {
        toast({
          title: 'Confirm your identity',
          description: 'Enter your authenticator code, then click Re-enroll again.',
        })

        navigate('/auth/mfa', { state: { from: { pathname: '/profile?tab=account' } } })

        return
      }

      const { error } = await supabase.auth.mfa.unenroll({ factorId: mfaFactor.id })

      if (error) {
        toast({
          title: 'Failed to re-enroll',
          description: error.message,
          variant: 'destructive',
        })

        return
      }
    }

    navigate('/auth/mfa/enroll', { state: { returnTo: '/profile?tab=account' } })
  }

  // const handleLogoutAllDevices = () => {
  //   toast({
  //     title: 'Sessions Ended',
  //     description: 'You have been logged out from all other devices.',
  //   })
  // }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center'>
          <Lock className='w-5 h-5 mr-2' />
          Account Security
        </CardTitle>
        <CardDescription>Manage your account</CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Password Section */}
        <div className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div>
              <Label className='text-base font-medium'>Password</Label>
            </div>
            <Button variant='outline' onClick={() => setShowPasswordForm(!showPasswordForm)}>
              Change Password
            </Button>
          </div>

          {showPasswordForm && (
            <Card className='bg-muted/20'>
              <CardContent className='pt-6'>
                <Form {...passwordForm}>
                  <form
                    onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
                    className='space-y-4'>
                    <FormField
                      control={passwordForm.control}
                      name='currentPassword'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Password</FormLabel>
                          <FormControl>
                            <div className='relative'>
                              <Input {...field} type={showCurrentPassword ? 'text' : 'password'} />
                              <button
                                type='button'
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'>
                                {showCurrentPassword ? (
                                  <EyeOff className='w-4 h-4' />
                                ) : (
                                  <Eye className='w-4 h-4' />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={passwordForm.control}
                      name='newPassword'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Password</FormLabel>
                          <FormControl>
                            <div className='relative'>
                              <Input {...field} type={showNewPassword ? 'text' : 'password'} />
                              <button
                                type='button'
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'>
                                {showNewPassword ? (
                                  <EyeOff className='w-4 h-4' />
                                ) : (
                                  <Eye className='w-4 h-4' />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={passwordForm.control}
                      name='confirmPassword'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm New Password</FormLabel>
                          <FormControl>
                            <div className='relative'>
                              <Input
                                {...field}
                                type={showConfirmNewPassword ? 'text' : 'password'}
                              />
                              <button
                                type='button'
                                onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'>
                                {showConfirmNewPassword ? (
                                  <EyeOff className='w-4 h-4' />
                                ) : (
                                  <Eye className='w-4 h-4' />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {mfaFactor && (
                      <FormField
                        control={passwordForm.control}
                        name='authenticatorCode'
                        rules={{
                          required: 'Enter the code from your authenticator app',
                          pattern: { value: /^\d{6}$/, message: 'The code must be 6 digits' },
                        }}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Authenticator Code</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder='000000'
                                inputMode='numeric'
                                maxLength={6}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <div className='flex gap-2'>
                      <Button type='submit'>Update Password</Button>
                      <Button
                        type='button'
                        variant='outline'
                        onClick={() => setShowPasswordForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Default Report Password */}
        <div className='py-4 space-y-4 border-t'>
          <div>
            <Label className='text-base font-medium'>Default Report Password</Label>
            <p className='text-sm text-muted-foreground'>
              Pre-fills the password field whenever you send a report. You can always change it for
              an individual send.
            </p>
          </div>

          {isLoadingReportPassword ? (
            <p className='text-sm text-muted-foreground'>Loading...</p>
          ) : (
            <div className='flex items-end gap-2'>
              <div className='relative flex-1'>
                <Input
                  value={defaultReportPassword}
                  onChange={e => setDefaultReportPassword(e.target.value)}
                  type={showDefaultReportPassword ? 'text' : 'password'}
                />

                <button
                  type='button'
                  onClick={() => setShowDefaultReportPassword(!showDefaultReportPassword)}
                  className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'>
                  {showDefaultReportPassword ? (
                    <EyeOff className='w-4 h-4' />
                  ) : (
                    <Eye className='w-4 h-4' />
                  )}
                </button>
              </div>
              <Button onClick={handleSaveDefaultReportPassword} disabled={isSavingReportPassword}>
                {isSavingReportPassword ? 'Saving...' : 'Save'}
              </Button>
            </div>
          )}
        </div>

        {/* Two-Factor Authentication */}
        <div className='py-4 space-y-4 border-t'>
          <div>
            <Label className='text-base font-medium'>Two-Factor Authentication</Label>
            <p className='text-sm text-muted-foreground'>
              Choose how you verify your identity. We ask for a code on each new browser, then every
              30 days or after 14 days without activity.
            </p>
          </div>

          {mfaLoading ? (
            <p className='text-sm text-muted-foreground'>Checking status...</p>
          ) : (
            <div className='grid gap-3'>
              {/* Email Option */}
              <div
                className={`flex items-start justify-between p-4 rounded-lg border-2 transition-colors ${
                  preference === 'email' ? 'border-border bg-brand/5' : 'border-border bg-muted/20'
                }`}>
                <div className='flex items-start gap-3'>
                  <Mail className='w-5 h-5 mt-0.5 text-muted-foreground' />
                  <div>
                    <p className='text-sm font-medium'>Email Verification</p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                      A 6-digit code is sent to your email
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-2 ml-4 shrink-0'>
                  {preference === 'email' ? (
                    <span className='px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700'>
                      Active
                    </span>
                  ) : (
                    <Button variant='outline' size='sm' onClick={handleSwitchToEmail}>
                      Switch
                    </Button>
                  )}
                </div>
              </div>

              {/* Authenticator App Option */}
              <div
                className={`flex items-start justify-between p-4 rounded-lg border-2 transition-colors ${
                  preference === 'totp' ? 'border-border bg-brand/5' : 'border-border bg-muted/20'
                }`}>
                <div className='flex items-start gap-3'>
                  <Smartphone className='w-5 h-5 mt-0.5 text-muted-foreground' />
                  <div>
                    <p className='text-sm font-medium'>Authenticator App</p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                      Use Google Authenticator or Authy for a time-based code
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-2 ml-4 shrink-0'>
                  {preference === 'totp' ? (
                    <>
                      <span className='px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700'>
                        Active
                      </span>
                      <div className='w-px h-4 bg-border' />
                      <Button
                        variant='ghost'
                        size='sm'
                        className='text-muted-foreground'
                        onClick={handleReenroll}>
                        Re-enroll
                      </Button>
                    </>
                  ) : (
                    <Button variant='outline' size='sm' onClick={handleSwitchToTotp}>
                      Switch
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Sessions */}
        {/* <div className='pt-4 space-y-4 border-t'>
          <div className='flex items-center justify-between'>
            <div>
              <Label className='text-base font-medium'>Active Sessions</Label>
              <p className='text-sm text-muted-foreground'>
                You are currently logged in on 3 devices
              </p>
            </div>
            <Button variant='outline' onClick={handleLogoutAllDevices}>
              <LogOut className='w-4 h-4 mr-2' />
              Logout All Devices
            </Button>
          </div>

          <div className='space-y-2'>
            <div className='flex items-center justify-between p-3 rounded-md bg-muted/20'>
              <div>
                <p className='text-sm font-medium'>Current Session</p>
                <p className='text-xs text-muted-foreground'>Chrome on Windows • Active now</p>
              </div>
              <span className='px-2 py-1 text-xs rounded-full bg-success/10 text-success'>
                Current
              </span>
            </div>
            <div className='flex items-center justify-between p-3 rounded-md bg-muted/20'>
              <div>
                <p className='text-sm font-medium'>Mobile Device</p>
                <p className='text-xs text-muted-foreground'>Safari on iPhone • 2 hours ago</p>
              </div>
              <Button variant='ghost' size='sm'>
                Logout
              </Button>
            </div>
          </div>
        </div> */}
      </CardContent>
    </Card>
  )
}

export default AccountSettingsSection
