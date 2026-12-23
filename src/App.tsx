import { OfflineSyncProvider } from '@/components/OfflineSyncProvider'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as SonnerToaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { OrganizationProvider } from '@/contexts/OrganizationContext'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import PublicRoute from '@/components/auth/PublicRoute'
import SchoolRouter from '@/components/SchoolRouter'
import DashboardLayout from '@/components/layout/DashboardLayout'
import Index from './pages/Index'
import Students from './pages/Students'
import StudentProfile from './pages/StudentProfile'
import SchoolSupportForm from './pages/student/SchoolSupportForm'
import SchoolSupport from './pages/SchoolSupport'
import CreateSchoolSupportForm from './pages/CreateSchoolSupportForm'
import MonthlyProgressCheck from './pages/student/MonthlyProgressCheck'
import GenerateGoalSheet from './pages/student/GenerateGoalSheet'
import Screenings from './pages/Screenings'
import Reports from './pages/Reports'
import SchoolWideReports from './pages/SchoolWideReports'
import SchoolWideHearingReports from './pages/SchoolWideHearingReports'
import SpeechReports from './pages/SpeechReports'
import HearingReports from './pages/HearingReports'
import Management from './pages/Management'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import VerifyEmail from './pages/auth/VerifyEmail'
import AcceptInvitation from './pages/auth/AcceptInvitation'
import ViewReport from './pages/ViewReport'
import Onboarding from './pages/Onboarding'
import NotFound from './pages/NotFound'
import SpeechScreening from './pages/SpeechScreening'
import Rescreening from './pages/Rescreening'
import HearingScreening from './pages/HearingScreening'
import HearingScreenings from './pages/HearingScreenings'
import EditScreening from './pages/EditScreening'
import EditHearingScreening from './pages/EditHearingScreening'
import Logout from './components/auth/Logout'
import MonthlyMeetings from './pages/monthly-meetings/MonthlyMeetings'
import StartMonthlyMeeting from './pages/monthly-meetings/StartMonthlyMeeting'
import EditMonthlyMeeting from './pages/monthly-meetings/EditMonthlyMeeting'
import Caseload from './pages/Caseload'
import GoalSheets from './pages/GoalSheets'
import SchoolWideGoalSheets from './pages/SchoolWideGoalSheets'
import CustomizableGoalSheets from './pages/CustomizableGoalSheets'
import CustomizableGoalSheetNew from './pages/CustomizableGoalSheetNew'
import CustomizableGoalSheet from './pages/CustomizableGoalSheet'
import MfaChallenge from './pages/auth/MfaChallenge'
import MfaEnroll from './pages/auth/MfaEnroll'
import EmailOtpChallenge from './pages/auth/EmailOtpChallenge'
import RoleGuard from './components/auth/RoleGuard'
import Consent from './pages/Consent'
import Documents from './pages/Documents'
import CompassProfiles from './pages/CompassProfiles'
import CompassProfileNew from './pages/CompassProfileNew'
import CompassProfile from './pages/CompassProfile'
import CompassAccessGuard from './components/auth/CompassAccessGuard'
import RedirectWithParams from '@/components/RedirectWithParams'
import { paths } from '@/lib/paths'

const ClockSkewBanner = () => {
  const { clockSkewMinutes } = useAuth()

  if (clockSkewMinutes === null) return null

  const direction = clockSkewMinutes > 0 ? 'ahead of' : 'behind'

  return (
    <div className='fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-amber-950 text-sm font-medium text-center py-2 px-4'>
      Your computer's clock looks like it's set about {Math.abs(clockSkewMinutes)} minute
      {Math.abs(clockSkewMinutes) === 1 ? '' : 's'} {direction} the real time. This can cause you to
      be signed out unexpectedly — please check your device's date & time settings.
    </div>
  )
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false,
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
})

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <OrganizationProvider>
          <ClockSkewBanner />
          <Toaster />
          <SonnerToaster />
          <OfflineSyncProvider>
            <BrowserRouter>
              <Routes>
                {/* Auth Routes */}
                <Route
                  path='/auth/login'
                  element={
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  }
                />
                <Route
                  path='/auth/signup'
                  element={
                    <PublicRoute>
                      <Signup />
                    </PublicRoute>
                  }
                />
                <Route
                  path='/auth/forgot-password'
                  element={
                    <PublicRoute>
                      <ForgotPassword />
                    </PublicRoute>
                  }
                />
                <Route path='/auth/reset-password/' element={<ResetPassword />} />
                <Route
                  path='/auth/verify-email'
                  element={
                    <PublicRoute>
                      <VerifyEmail />
                    </PublicRoute>
                  }
                />
                <Route
                  path='/auth/verify-email/:token'
                  element={
                    <PublicRoute>
                      <VerifyEmail />
                    </PublicRoute>
                  }
                />
                <Route
                  path='/auth/verify-email/pending'
                  element={
                    <PublicRoute>
                      <VerifyEmail />
                    </PublicRoute>
                  }
                />
                <Route
                  path='/invite/:token'
                  element={
                    <PublicRoute>
                      <AcceptInvitation />
                    </PublicRoute>
                  }
                />

                <Route path='/view-report/:token' element={<ViewReport />} />

                <Route path='/auth/mfa' element={<MfaChallenge />} />
                <Route path='/auth/mfa/enroll' element={<MfaEnroll />} />
                <Route path='/auth/email-otp' element={<EmailOtpChallenge />} />

                {/* Onboarding Route */}
                <Route path='/onboarding' element={<Onboarding />} />

                {/* Logout Route */}
                <Route path='/logout' element={<Logout />} />

                {/* Protected Routes - All share the DashboardLayout */}
                <Route
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }>
                  <Route path='/' element={<SchoolRouter>{null}</SchoolRouter>} />

                  {/* School-based routes */}
                  <Route
                    path='/school/:schoolId'
                    element={
                      <SchoolRouter>
                        <Index />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/students'
                    element={
                      <SchoolRouter>
                        <Students />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/students/:studentId'
                    element={
                      <SchoolRouter>
                        <StudentProfile />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/students/:studentId/progress-check'
                    element={
                      <SchoolRouter>
                        <MonthlyProgressCheck />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/students/:studentId/goal-sheet'
                    element={
                      <SchoolRouter>
                        <GenerateGoalSheet />
                      </SchoolRouter>
                    }
                  />

                  {/* Screening Routes */}
                  <Route path='/speech/screenings' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/speech/screenings/new'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route path='/speech/rescreening' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/speech/rescreening/:studentId'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route path='/hearing/screenings' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/hearing/screenings/new'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/speech/screenings/:screeningId/edit'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/hearing/screenings/:screeningId/edit'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />

                  <Route
                    path='/school/:schoolId/speech/screenings'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <Screenings />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/screenings/new'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <SpeechScreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/screenings/new/:studentId'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <SpeechScreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/rescreening'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <Rescreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/rescreening/:studentId'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <Rescreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/hearing/screenings'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'hearing_technician']}>
                          <HearingScreenings />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/hearing/screenings/new'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'hearing_technician']}>
                          <HearingScreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/hearing/screenings/new/:studentId'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'hearing_technician']}>
                          <HearingScreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/screenings/:screeningId/edit'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <EditScreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/hearing/screenings/:screeningId/edit'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'hearing_technician']}>
                          <EditHearingScreening />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  {/* Old Hearing URLs, kept so bookmarks and shared links still work */}
                  <Route
                    path='/screenings/hearing'
                    element={
                      <RedirectWithParams
                        to={params => paths.hearing.screenings(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screenings/hearing'
                    element={
                      <RedirectWithParams
                        to={params => paths.hearing.screenings(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/screening/hearing'
                    element={
                      <RedirectWithParams
                        to={params => paths.hearing.screeningCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screening/hearing'
                    element={
                      <RedirectWithParams
                        to={params => paths.hearing.screeningCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screening/hearing/:studentId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.hearing.screeningCreate(params.schoolId, params.studentId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/edit-hearing-screening/:screeningId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.hearing.screeningEdit(params.schoolId, params.screeningId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/edit-hearing-screening/:screeningId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.hearing.screeningEdit(params.schoolId, params.screeningId)
                        }
                      />
                    }
                  />

                  {/* Old Speech screening URLs, kept so bookmarks and shared links still work */}
                  <Route
                    path='/screenings'
                    element={
                      <RedirectWithParams to={params => paths.speech.screenings(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screenings'
                    element={
                      <RedirectWithParams to={params => paths.speech.screenings(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/screening/speech'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.screeningCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screening/speech'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.screeningCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screening/speech/:studentId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.speech.screeningCreate(params.schoolId, params.studentId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/edit-screening/:screeningId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.speech.screeningEdit(params.schoolId, params.screeningId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/edit-screening/:screeningId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.speech.screeningEdit(params.schoolId, params.screeningId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/screening/rescreening'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.rescreening(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/screening/rescreening/:studentId'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.rescreening(params.schoolId, params.studentId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screening/rescreening'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.rescreening(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/screening/rescreening/:studentId'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.rescreening(params.schoolId, params.studentId)}
                      />
                    }
                  />

                  {/* Students */}
                  <Route path='/students' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/students/:studentId'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/students/:studentId/progress-check'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/students/:studentId/goal-sheet'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />

                  <Route path='/speech/caseload' element={<SchoolRouter>{null}</SchoolRouter>} />

                  <Route
                    path='/school/:schoolId/speech/caseload'
                    element={
                      <SchoolRouter>
                        <Caseload />
                      </SchoolRouter>
                    }
                  />

                  {/* Old Caseload URLs, kept so bookmarks and shared links still work */}
                  <Route
                    path='/caseload'
                    element={
                      <RedirectWithParams to={params => paths.speech.caseload(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/caseload'
                    element={
                      <RedirectWithParams to={params => paths.speech.caseload(params.schoolId)} />
                    }
                  />

                  <Route path='/consent' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/school/:schoolId/consent'
                    element={
                      <SchoolRouter>
                        <Consent />
                      </SchoolRouter>
                    }
                  />

                  {/* Compass Profiles */}
                  <Route path='/compass/profiles' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/school/:schoolId/compass/profiles'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <CompassAccessGuard>
                            <CompassProfiles />
                          </CompassAccessGuard>
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/compass/profiles/new'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/compass/profiles/new'
                    element={
                      <SchoolRouter>
                        <CompassAccessGuard>
                          <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                            <CompassProfileNew />
                          </RoleGuard>
                        </CompassAccessGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/compass/profiles/:profileId'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/compass/profiles/:profileId'
                    element={
                      <SchoolRouter>
                        <CompassAccessGuard>
                          <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                            <CompassProfile />
                          </RoleGuard>
                        </CompassAccessGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/compass-profiles'
                    element={
                      <RedirectWithParams to={params => paths.compass.profiles(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/compass-profiles'
                    element={
                      <RedirectWithParams to={params => paths.compass.profiles(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/compass-profiles/new'
                    element={
                      <RedirectWithParams
                        to={params => paths.compass.profileCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/compass-profiles/new'
                    element={
                      <RedirectWithParams
                        to={params => paths.compass.profileCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/compass-profiles/:profileId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.compass.profileDetail(params.schoolId, params.profileId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/compass-profiles/:profileId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.compass.profileDetail(params.schoolId, params.profileId)
                        }
                      />
                    }
                  />

                  <Route path='/documents' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/school/:schoolId/documents'
                    element={
                      <SchoolRouter>
                        <Documents />
                      </SchoolRouter>
                    }
                  />

                  {/* Reports */}
                  <Route path='/reports' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/reports/school-wide-speech'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/reports/school-wide-hearing'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route path='/reports/speech' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route path='/reports/hearing' element={<SchoolRouter>{null}</SchoolRouter>} />

                  <Route
                    path='/school/:schoolId/reports'
                    element={
                      <SchoolRouter>
                        <Reports />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/reports/school-wide-speech'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <SchoolWideReports />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/reports/goal-sheets'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/reports/goal-sheets'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <GoalSheets />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/reports/school-wide-goal-sheets'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/reports/school-wide-goal-sheets'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <SchoolWideGoalSheets />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/reports/customizable-goal-sheets/new'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/reports/customizable-goal-sheets/new'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <CustomizableGoalSheetNew />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/reports/customizable-goal-sheets/:sheetId'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/reports/customizable-goal-sheets/:sheetId'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <CustomizableGoalSheet />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/reports/customizable-goal-sheets'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/school/:schoolId/reports/customizable-goal-sheets'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <CustomizableGoalSheets />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  <Route
                    path='/school/:schoolId/reports/school-wide-hearing'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'hearing_technician']}>
                          <SchoolWideHearingReports />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/reports/speech'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'slp']}>
                          <SpeechReports />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/reports/hearing'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin', 'hearing_technician']}>
                          <HearingReports />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />

                  {/* Old Reports URLs (/speech-screening-reports), kept so bookmarks and shared links still work */}
                  <Route
                    path='/speech-screening-reports'
                    element={
                      <RedirectWithParams to={params => paths.reports.hub(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/speech'
                    element={
                      <RedirectWithParams to={params => paths.reports.speech(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/hearing'
                    element={
                      <RedirectWithParams to={params => paths.reports.hearing(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/school-wide-speech'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.schoolWideSpeech(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/school-wide-hearing'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.schoolWideHearing(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/goal-sheets'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.goalSheets(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/school-wide-goal-sheets'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.schoolWideGoalSheet(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/customizable-goal-sheets'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.customGoalSheets(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/customizable-goal-sheets/new'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.customGoalSheetsCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/speech-screening-reports/customizable-goal-sheets/:sheetId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.reports.customGoalSheetDetail(params.schoolId, params.sheetId)
                        }
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports'
                    element={
                      <RedirectWithParams to={params => paths.reports.hub(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/speech'
                    element={
                      <RedirectWithParams to={params => paths.reports.speech(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/hearing'
                    element={
                      <RedirectWithParams to={params => paths.reports.hearing(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/school-wide-speech'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.schoolWideSpeech(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/school-wide-hearing'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.schoolWideHearing(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/goal-sheets'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.goalSheets(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/school-wide-goal-sheets'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.schoolWideGoalSheet(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/customizable-goal-sheets'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.customGoalSheets(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/customizable-goal-sheets/new'
                    element={
                      <RedirectWithParams
                        to={params => paths.reports.customGoalSheetsCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech-screening-reports/customizable-goal-sheets/:sheetId'
                    element={
                      <RedirectWithParams
                        to={params =>
                          paths.reports.customGoalSheetDetail(params.schoolId, params.sheetId)
                        }
                      />
                    }
                  />

                  {/* Monthly Meetings */}
                  <Route path='/speech/meetings' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/speech/meetings/new'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />
                  <Route
                    path='/speech/meetings/:meetingId/edit'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />

                  <Route
                    path='/school/:schoolId/speech/meetings'
                    element={
                      <SchoolRouter>
                        <MonthlyMeetings />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/meetings/new'
                    element={
                      <SchoolRouter>
                        <StartMonthlyMeeting />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/speech/meetings/:meetingId/edit'
                    element={
                      <SchoolRouter>
                        <EditMonthlyMeeting />
                      </SchoolRouter>
                    }
                  />

                  {/* Old Meetings URLs, kept so bookmarks and shared links still work */}
                  <Route
                    path='/monthly-meetings'
                    element={
                      <RedirectWithParams to={params => paths.speech.meetings(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/monthly-meetings/create'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.meetingCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/monthly-meetings/edit/:meetingId'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.meetingEdit(params.schoolId, params.meetingId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/monthly-meetings'
                    element={
                      <RedirectWithParams to={params => paths.speech.meetings(params.schoolId)} />
                    }
                  />
                  <Route
                    path='/school/:schoolId/monthly-meetings/create'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.meetingCreate(params.schoolId)}
                      />
                    }
                  />
                  <Route
                    path='/school/:schoolId/monthly-meetings/edit/:meetingId'
                    element={
                      <RedirectWithParams
                        to={params => paths.speech.meetingEdit(params.schoolId, params.meetingId)}
                      />
                    }
                  />

                  {/* School Support */}
                  <Route path='/school-support' element={<SchoolRouter>{null}</SchoolRouter>} />
                  <Route
                    path='/school-support/create'
                    element={<SchoolRouter>{null}</SchoolRouter>}
                  />

                  <Route
                    path='/school/:schoolId/school-support'
                    element={
                      <SchoolRouter>
                        <SchoolSupport />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/school/:schoolId/school-support/create'
                    element={
                      <SchoolRouter>
                        <CreateSchoolSupportForm />
                      </SchoolRouter>
                    }
                  />

                  {/* Management, Profile, Notifications */}
                  <Route
                    path='/management'
                    element={
                      <SchoolRouter>
                        <RoleGuard allowedRoles={['admin', 'super_admin']}>
                          <Management />
                        </RoleGuard>
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/profile'
                    element={
                      <SchoolRouter>
                        <Profile />
                      </SchoolRouter>
                    }
                  />
                  <Route
                    path='/notifications'
                    element={
                      <SchoolRouter>
                        <Notifications />
                      </SchoolRouter>
                    }
                  />
                </Route>

                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path='*' element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </OfflineSyncProvider>
        </OrganizationProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
)

export default App
