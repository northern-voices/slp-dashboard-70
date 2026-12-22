import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useAuth } from '@/contexts/AuthContext'
import StudentSearchSelector from '@/components/screening/StudentSearchSelector'
import { Mail, User, Send, Eye } from 'lucide-react'
import { Student, Screening } from '@/types/database'
import { useSpeechScreeningsByStudent } from '@/hooks/screenings/use-screenings'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { SCREENING_RESULTS } from '@/constants/screeningResults'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import ScreeningDetailsModal from '@/components/students/screening-history/ScreeningDetailsModal'
import {
  ResponsiveTable,
  ResponsiveTableRow,
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/responsive-table'
import { edgeFunctionsApi } from '@/api/edgeFunctions'
import { SPEECH_GOAL_SHEET_OPTIONS } from '@/constants/reportOptions'
import { upsertEmailHistory } from '@/api/emailHistory'
import ReportTypeSelector from '@/components/reports/shared/ReportTypeSelector'
import MultiEmailInput from '@/components/reports/shared/MultiEmailInput'
import ReportSendModal from '@/components/reports/shared/ReportSendModal'
import { useEmailSuggestions } from '@/hooks/useEmailSuggestions'
import ReportPasswordInput from '@/components/reports/shared/ReportPasswordInput'
import { useDefaultReportPassword } from '@/hooks/useDefaultReportPassword'
import { parseDateSafely } from '@/utils/dateUtils'
import { useCustomizableGoalSheetsByStudent } from '@/hooks/goalSheets/use-customizable-goal-sheets'
import { paths } from '@/lib/paths'

type GoalSheetLevel = 1 | 2 | 'both'

const SpeechGoalSheets = () => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [selectedReports, setSelectedReports] = useState<string[]>([
    SPEECH_GOAL_SHEET_OPTIONS[0].value,
  ])
  const [selectedScreening, setSelectedScreening] = useState<Screening | null>(null)
  const [selectedCustomizableGoalSheetId, setSelectedCustomizableGoalSheetId] = useState<
    string | null
  >(null)
  const [selectedLevel, setSelectedLevel] = useState<GoalSheetLevel | null>(null)
  const [recipientEmails, setRecipientEmails] = useState<string[]>([])
  const [isEmailLoading, setIsEmailLoading] = useState(false)
  const [selectedScreeningForDetails, setSelectedScreeningForDetails] = useState<Screening | null>(
    null
  )
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'success' | 'error'>('success')
  const [modalMessage, setModalMessage] = useState('')
  const [password, setPassword] = useState('')
  const defaultReportPassword = useDefaultReportPassword()

  const navigate = useNavigate()
  const { currentSchool } = useCurrentSchool()
  const { user } = useAuth()
  const { data: customizableGoalSheets = [] } = useCustomizableGoalSheetsByStudent(
    selectedStudent?.id
  )

  useEffect(() => {
    if (user?.email) setRecipientEmails([user.email])
  }, [user?.email])

  useEffect(() => {
    if (defaultReportPassword) setPassword(defaultReportPassword)
  }, [defaultReportPassword])

  useEffect(() => {
    setSelectedCustomizableGoalSheetId(customizableGoalSheets[0]?.id ?? null)
  }, [customizableGoalSheets])

  const {
    emails: emailHistory,
    removableEmails,
    removeEmail,
  } = useEmailSuggestions(user?.id, currentSchool?.id)

  const handleToggleReport = (value: string) => {
    setSelectedReports(prev =>
      prev.includes(value) ? prev.filter(r => r !== value) : [...prev, value]
    )
  }

  const getGoalSummary = (sheet: { pages: { goal_text: string }[] }) => {
    const [firstPage, ...rest] = sheet.pages
    if (!firstPage) return ''
    return rest.length > 0 ? `${firstPage.goal_text} (+${rest.length} more)` : firstPage.goal_text
  }

  const handleSendEmail = async () => {
    const needsInitialGoalSheet = selectedReports.includes('initial-goal-sheet')
    const needsCustomizableGoalSheet = selectedReports.includes('customizable-goal-sheet')

    if (
      selectedReports.length === 0 ||
      recipientEmails.length === 0 ||
      (needsInitialGoalSheet && (!selectedScreening || selectedLevel === null)) ||
      (needsCustomizableGoalSheet && !selectedCustomizableGoalSheetId)
    )
      return

    setIsEmailLoading(true)
    try {
      for (const reportType of selectedReports) {
        if (reportType === 'initial-goal-sheet' && selectedScreening && selectedLevel !== null) {
          await edgeFunctionsApi.studentGoalSheet(
            selectedScreening.id,
            selectedLevel,
            recipientEmails,
            password
          )
        } else if (reportType === 'customizable-goal-sheet' && selectedCustomizableGoalSheetId) {
          await edgeFunctionsApi.studentCustomizableGoalSheet(
            selectedCustomizableGoalSheetId,
            recipientEmails,
            password
          )
        } else if (reportType === 'progress-goal-sheet') {
          console.warn('progress-goal-sheet not yet mapped')
        }
      }

      if (user?.id) upsertEmailHistory(user.id, recipientEmails).catch(console.error)

      setModalType('success')
      setModalMessage(`Reports sent successfully to ${recipientEmails.join(', ')}`)
      setIsSuccessModalOpen(true)
    } catch (error) {
      console.error('Error sending email:', error)
      setModalType('error')
      setModalMessage('Failed to send report. Please try again.')
      setIsSuccessModalOpen(true)
    } finally {
      setIsEmailLoading(false)
    }
  }

  const handleStudentSelect = (student: Student | null) => {
    setSelectedStudent(student)
    setSelectedScreening(null)
    setSelectedLevel(null)
    setSelectedCustomizableGoalSheetId(null)
  }

  const handleGoBackToReports = () => {
    setIsSuccessModalOpen(false)
    navigate(paths.reports.goalSheets(currentSchool?.id))
  }

  const handleStayOnPage = () => {
    setIsSuccessModalOpen(false)
    setSelectedStudent(null)
    setSelectedScreening(null)
    setSelectedLevel(null)
    setSelectedCustomizableGoalSheetId(null)
    setSelectedReports([SPEECH_GOAL_SHEET_OPTIONS[0].value])
    setRecipientEmails(user?.email ? [user.email] : [])
    setPassword(defaultReportPassword)
  }

  return (
    <>
      <div className='space-y-4'>
        {/* Student Selector */}
        <div className='space-y-2'>
          <label className='text-xl font-medium text-gray-700'>Select Student</label>
          <StudentSearchSelector
            selectedStudent={selectedStudent}
            onStudentSelect={handleStudentSelect}
            isStudentCreatable={false}
          />
        </div>

        {/* Selected Student Info */}
        {selectedStudent && (
          <div className='p-3 border border-blue-200 rounded-lg bg-blue-50'>
            <div className='flex items-center gap-2'>
              <User className='w-4 h-4 text-blue-600' />
              <span className='font-medium text-blue-900'>
                {selectedStudent.first_name} {selectedStudent.last_name}
              </span>
              <span className='text-sm text-blue-700'>Grade {selectedStudent.grade}</span>
            </div>
          </div>
        )}

        {/* Report Type Selector — above screenings */}
        {selectedStudent && (
          <ReportTypeSelector
            reports={SPEECH_GOAL_SHEET_OPTIONS}
            selectedValues={selectedReports}
            onToggle={handleToggleReport}
            columns={2}
          />
        )}

        {/* Speech Screenings Table */}
        {selectedStudent && selectedReports.includes('initial-goal-sheet') && (
          <div className='space-y-3'>
            <h3 className='text-xl font-medium text-gray-700'>Screenings</h3>
            <SpeechScreeningsTable
              studentId={selectedStudent.id}
              selectedScreening={selectedScreening}
              onSelectScreening={setSelectedScreening}
              onViewDetails={screening => {
                setSelectedScreeningForDetails(screening)
                setIsDetailsModalOpen(true)
              }}
            />
          </div>
        )}

        {/* Level Selector */}
        {selectedStudent && selectedScreening && selectedReports.includes('initial-goal-sheet') && (
          <div className='space-y-2'>
            <h3 className='text-xl font-medium text-gray-700'>Select Level</h3>
            <RadioGroup
              value={selectedLevel === null ? '' : String(selectedLevel)}
              onValueChange={value =>
                setSelectedLevel(value === 'both' ? value : (Number(value) as 1 | 2))
              }
              className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
              <label
                htmlFor='level-1'
                className='flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 has-[[data-state=checked]]:border-blue-500 has-[[data-state=checked]]:bg-blue-50'>
                <RadioGroupItem value='1' id='level-1' />
                <div>
                  <p className='font-medium text-gray-900'>Level 1</p>
                  <p className='text-xs text-gray-500'>Early-developing sounds</p>
                </div>
              </label>

              <label
                htmlFor='level-2'
                className='flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 has-[[data-state=checked]]:border-blue-500 has-[[data-state=checked]]:bg-blue-50'>
                <RadioGroupItem value='2' id='level-2' />
                <div>
                  <p className='font-medium text-gray-900'>Level 2</p>
                  <p className='text-xs text-gray-500'>Later-developing sounds</p>
                </div>
              </label>

              <label
                htmlFor='level-both'
                className='flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 has-[[data-state=checked]]:border-blue-500 has-[[data-state=checked]]:bg-blue-50'>
                <RadioGroupItem value='both' id='level-both' />
                <div>
                  <p className='font-medium text-gray-900'>Both Levels</p>
                  <p className='text-xs text-gray-500'>Send Level 1 & 2 together</p>
                </div>
              </label>
            </RadioGroup>
          </div>
        )}
        {/* Customizable Goal Sheet Picker */}
        {selectedStudent && selectedReports.includes('customizable-goal-sheet') && (
          <div className='space-y-2'>
            <h3 className='text-xl font-medium text-gray-700'>Select Customizable Goal Sheet</h3>

            {customizableGoalSheets.length === 0 ? (
              <div className='py-4 text-sm text-center text-gray-500'>
                No customizable goal sheets found for this student.
              </div>
            ) : customizableGoalSheets.length === 1 ? (
              <div className='p-4 border border-blue-200 rounded-lg bg-blue-50'>
                <p className='text-sm font-medium text-blue-900'>
                  {getGoalSummary(customizableGoalSheets[0])}
                </p>
                <p className='mt-1 text-xs text-blue-700'>
                  Last updated{' '}
                  {format(parseDateSafely(customizableGoalSheets[0].updated_at), 'MMM d, yyyy')}
                </p>
              </div>
            ) : (
              <RadioGroup
                value={selectedCustomizableGoalSheetId ?? ''}
                onValueChange={setSelectedCustomizableGoalSheetId}
                className='space-y-2'>
                {customizableGoalSheets.map((sheet, index) => (
                  <label
                    key={sheet.id}
                    htmlFor={`customizable-goal-sheet-${sheet.id}`}
                    className='flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 has-[[data-state=checked]]:border-blue-500 has-[[data-state=checked]]:bg-blue-50'>
                    <RadioGroupItem value={sheet.id} id={`customizable-goal-sheet-${sheet.id}`} />
                    <div>
                      <p className='font-medium text-gray-900'>
                        {getGoalSummary(sheet)}
                        {index === 0 && (
                          <span className='ml-2 text-xs font-normal text-blue-600'>
                            (Most recent)
                          </span>
                        )}
                      </p>
                      <p className='text-xs text-gray-500'>
                        Last updated {format(parseDateSafely(sheet.updated_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </label>
                ))}
              </RadioGroup>
            )}
          </div>
        )}
      </div>

      {/* Email Section */}
      {selectedStudent && (
        <div className='p-4 mt-6 border border-gray-200 rounded-lg bg-gray-50'>
          <h4 className='flex items-center gap-2 mb-4 text-xl font-medium text-gray-700'>
            <Mail className='w-5 h-5' />
            Send {selectedStudent.first_name}'s Goal Sheets
          </h4>

          <MultiEmailInput
            recipientEmails={recipientEmails}
            onChange={setRecipientEmails}
            emailHistory={emailHistory}
            removableEmails={removableEmails}
            onDeleteSuggestion={removeEmail}
          />

          <ReportPasswordInput password={password} onChange={setPassword} />

          <div className='mt-6'>
            <Button
              onClick={handleSendEmail}
              variant='default'
              size='sm'
              className='w-full text-white bg-blue-600 h-9 hover:bg-blue-700'
              disabled={
                selectedReports.length === 0 ||
                recipientEmails.length === 0 ||
                !password.trim() ||
                isEmailLoading ||
                (selectedReports.includes('initial-goal-sheet') &&
                  (!selectedScreening || selectedLevel === null)) ||
                (selectedReports.includes('customizable-goal-sheet') &&
                  !selectedCustomizableGoalSheetId)
              }>
              <Send className='w-4 h-4 mr-2' />
              {isEmailLoading ? 'Sending...' : 'Send Reports'}
            </Button>
          </div>
        </div>
      )}

      <ScreeningDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        screening={selectedScreeningForDetails}
      />

      <ReportSendModal
        isOpen={isSuccessModalOpen}
        modalType={modalType}
        modalMessage={modalMessage}
        onStayOnPage={handleStayOnPage}
        onGoBack={handleGoBackToReports}
        onClose={() => setIsSuccessModalOpen(false)}
      />
    </>
  )
}

// Speech Screenings Table Component
const SpeechScreeningsTable = ({
  studentId,
  selectedScreening,
  onSelectScreening,
  onViewDetails,
}: {
  studentId: string
  selectedScreening: Screening | null
  onSelectScreening: (screening: Screening | null) => void
  onViewDetails: (screening: Screening) => void
}) => {
  const { data: screeningsData, isLoading, error } = useSpeechScreeningsByStudent(studentId)

  const studentScreenings = screeningsData || []

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-4'>
        <span className='text-sm text-gray-600'>Loading screenings...</span>
      </div>
    )
  }

  if (error) {
    return <div className='text-sm text-red-600'>Error loading screenings. Please try again.</div>
  }

  if (studentScreenings.length === 0) {
    return (
      <div className='py-4 text-sm text-center text-gray-500'>
        No speech screenings found for this student.
      </div>
    )
  }

  const getResultBadge = (result: string | undefined) => {
    if (!result) return <Badge variant='secondary'>No Result</Badge>

    const config = SCREENING_RESULTS[result.toLowerCase() as keyof typeof SCREENING_RESULTS]
    if (!config) return <Badge variant='secondary'>{result}</Badge>

    return <Badge className={`${config.color} font-medium`}>{config.label}</Badge>
  }

  const getQualificationBadge = (screening: Screening) => {
    const noConsent = screening.result === 'non_registered_no_consent'
    if (noConsent)
      return <Badge className='bg-gray-100 text-gray-800 font-medium text-[10px]'>No Consent</Badge>

    if (screening.program_status === 'graduated') {
      const graduatedDate = screening.error_patterns?.screening_metadata?.graduated_date

      return (
        <div className='flex flex-col items-start gap-0.5'>
          <Badge className='bg-blue-100 text-blue-800 font-medium text-[10px]'>Graduated</Badge>
          {graduatedDate && (
            <span className='text-[10px] text-gray-500'>
              {format(parseDateSafely(graduatedDate), 'MMM d, yyyy')}
            </span>
          )}
        </div>
      )
    }

    if (screening.service_status === 'paused')
      return <Badge className='bg-purple-100 text-purple-800 font-medium text-[10px]'>Pause</Badge>

    if (screening.program_status === 'sub')
      return <Badge className='bg-orange-100 text-orange-800 font-medium text-[10px]'>Sub</Badge>

    if (screening.program_status === 'qualified')
      return <Badge className='bg-red-100 text-red-800 font-medium text-[10px]'>Qualifies</Badge>

    if (screening.program_status === 'to_be_determined')
      return (
        <Badge className='bg-yellow-100 text-yellow-800 font-medium text-[10px]'>
          Pending - TBD
        </Badge>
      )

    if (screening.program_status === 'not_in_program')
      return (
        <Badge className='bg-green-100 text-green-800 font-medium text-[10px]'>
          Not In Program
        </Badge>
      )

    return <Badge className='bg-gray-100 text-gray-800 font-medium text-[10px]'>Not Set</Badge>
  }

  return (
    <div className='overflow-hidden bg-white border border-gray-200 rounded-lg'>
      <div className='px-6 py-3 border-b border-gray-200 bg-gray-50'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <span className='text-sm font-medium text-gray-900'>Select a Screening</span>
          </div>
          <div className='flex items-center gap-1'>
            <div className='flex items-center gap-2'>
              <Badge
                variant='outline'
                className='flex items-center justify-center px-3 font-medium text-center text-blue-600 border-blue-300 bg-blue-50'>
                Total: {studentScreenings.length}
              </Badge>
            </div>

            <Button
              variant='outline'
              size='sm'
              disabled={!selectedScreening}
              onClick={() => onSelectScreening(null)}
              className='ml-2 text-xs h-7'>
              Clear
            </Button>
          </div>
        </div>
      </div>

      <div className='overflow-y-auto max-h-96'>
        <RadioGroup
          value={selectedScreening?.id || ''}
          onValueChange={value => {
            const screening = studentScreenings.find(s => s.id === value)
            onSelectScreening(screening || null)
          }}>
          <ResponsiveTable className='w-full'>
            <TableHeader>
              <tr>
                <TableHead className='w-12'></TableHead>
                <TableHead className='w-1/6 min-w-[100px]'>Date</TableHead>
                <TableHead className='w-1/6 min-w-[120px]'>Result</TableHead>
                <TableHead className='w-1/6 min-w-[120px]'>Program</TableHead>
                <TableHead className='w-1/6 min-w-[120px]'>Screener</TableHead>
                <TableHead className='w-1/6 min-w-[80px]'>Grade</TableHead>
                <TableHead className='w-12'></TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {studentScreenings.map(screening => (
                <ResponsiveTableRow
                  key={screening.id}
                  mobileCardContent={
                    <div className='space-y-3'>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <RadioGroupItem value={screening.id} id={`mobile-${screening.id}`} />
                          <h3 className='font-medium'>
                            {format(new Date(screening.created_at), 'MMM dd, yyyy')}
                          </h3>
                        </div>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => onViewDetails(screening)}
                          className='w-8 h-8 p-0 hover:bg-gray-100'>
                          <Eye className='w-4 h-4' />
                        </Button>
                      </div>
                      <div className='flex items-center gap-2'>
                        {getResultBadge(screening.result || screening.screening_result)}
                      </div>
                      <div className='flex items-center gap-2'>
                        {getQualificationBadge(screening)}
                      </div>
                      <div className='space-y-1 text-sm text-gray-600'>
                        <p>
                          <span className='font-medium'>Screener:</span> {screening.screener}
                        </p>
                        {screening.grade && (
                          <p>
                            <span className='font-medium'>Grade:</span> {screening.grade}
                          </p>
                        )}
                      </div>
                    </div>
                  }>
                  <TableCell>
                    <RadioGroupItem
                      value={screening.id}
                      id={`desktop-${screening.id}`}
                      className='mt-1.5'
                    />
                  </TableCell>
                  <TableCell className='max-w-0'>
                    <div className='truncate'>
                      <div className='text-sm font-medium text-gray-900'>
                        {format(new Date(screening.created_at), 'MMM dd, yyyy')}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className='max-w-0'>
                    <div className='truncate'>
                      {getResultBadge(screening.result || screening.screening_result)}
                    </div>
                  </TableCell>
                  <TableCell className='max-w-0'>
                    <div className='truncate'>{getQualificationBadge(screening)}</div>
                  </TableCell>
                  <TableCell className='max-w-0'>
                    <div className='truncate' title={screening.screener}>
                      {screening.screener}
                    </div>
                  </TableCell>
                  <TableCell className='max-w-0'>
                    <div className='truncate' title={screening.grade || 'No grade'}>
                      {screening.grade ? (
                        <div className='inline-block px-3 py-1 text-xs text-gray-500 bg-gray-200 rounded-lg'>
                          {screening.grade}
                        </div>
                      ) : (
                        '-'
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => onViewDetails(screening)}
                      className='w-8 h-8 p-0 hover:bg-gray-100'>
                      <Eye className='w-4 h-4' />
                    </Button>
                  </TableCell>
                </ResponsiveTableRow>
              ))}
            </TableBody>
          </ResponsiveTable>
        </RadioGroup>
      </div>
    </div>
  )
}

export default SpeechGoalSheets
