import { useForm } from 'react-hook-form'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useAuth } from '@/contexts/AuthContext'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { edgeFunctionsApi } from '@/api/edgeFunctions'
import { upsertEmailHistory } from '@/api/emailHistory'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Volume2, TrendingUp, CheckCircle, XCircle, Plus, List } from 'lucide-react'
import MultiEmailInput from './shared/MultiEmailInput'
import { useEmailSuggestions } from '@/hooks/useEmailSuggestions'
import ReportPasswordInput from './shared/ReportPasswordInput'
import { useDefaultReportPassword } from '@/hooks/useDefaultReportPassword'
import { getAcademicYearOptions } from '@/lib/academicYear'
import { paths } from '@/lib/paths'

const reportSchema = z.object({
  reportType: z.string().min(1, 'Please select a report type'),
  academicYear: z.string().min(1, 'Please select an academic year'),
  recipientEmails: z
    .array(z.string())
    .min(1, 'Please add at least one email')
    .refine(emails => emails.every(email => z.string().email().safeParse(email).success), {
      message: 'One or more emails are invalid. Please remove and re-enter them.',
    }),
  password: z.string().min(1, 'Please enter a password'),
})

type ReportFormData = z.infer<typeof reportSchema>

const HearingReportGenerationForm = () => {
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'success' | 'error'>('success')
  const [modalMessage, setModalMessage] = useState('')

  const { currentSchool } = useCurrentSchool()
  const { toast } = useToast()
  const navigate = useNavigate()
  const { user } = useAuth()

  const {
    emails: emailHistory,
    removableEmails,
    removeEmail,
  } = useEmailSuggestions(user?.id, currentSchool?.id)

  const academicYears = getAcademicYearOptions()
  const currentAcademicYear = academicYears[academicYears.length - 1]

  const form = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      reportType: '',
      academicYear: currentAcademicYear,
      recipientEmails: [],
      password: '',
    },
  })

  const defaultReportPassword = useDefaultReportPassword()

  useEffect(() => {
    if (defaultReportPassword && !form.getValues('password')) {
      form.setValue('password', defaultReportPassword)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultReportPassword])

  useEffect(() => {
    if (user?.email && form.getValues('recipientEmails').length === 0) {
      form.setValue('recipientEmails', [user.email])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email])

  const hearingReports = [
    {
      value: 'school-wide-hearing-reports',
      label: 'School Wide Hearing Reports',
      description: 'Create detailed hearing screening reports for all students',
      icon: Volume2,
      tooltip:
        'Produces comprehensive hearing screening reports for all students in the selected academic year.',
    },
    {
      value: 'school-summary-hearing-report',
      label: 'School Summary Hearing Report',
      description: 'Generate a school-wide summary of hearing screenings',
      icon: TrendingUp,
      tooltip: 'Summarizes school-wide hearing screenings with aggregate data and recommendations.',
    },
  ]

  const isSubmitting = form.formState.isSubmitting

  const onSubmit = async (data: ReportFormData) => {
    try {
      let result
      if (data.reportType === 'school-wide-hearing-reports') {
        result = await edgeFunctionsApi.schoolWideHearingReports(
          currentSchool.id,
          data.academicYear,
          data.recipientEmails,
          data.password
        )
      } else if (data.reportType === 'school-summary-hearing-report') {
        result = await edgeFunctionsApi.schoolSummaryHearingReport(
          currentSchool.id,
          data.academicYear,
          data.recipientEmails,
          data.password
        )
      }

      console.log(result, 'result')

      if (user?.id) upsertEmailHistory(user.id, data.recipientEmails).catch(console.error)

      setModalType('success')
      setModalMessage(
        `Your ${
          hearingReports.find(type => type.value === data.reportType)?.label
        } is being generated. You'll receive an email at ${data.recipientEmails.join(', ')} when it's ready.`
      )
      setIsSuccessModalOpen(true)
    } catch (error: unknown) {
      console.error('Error generating hearing report:', error)

      // Check if it's a FunctionsHttpError or timeout/network error
      // FunctionsHttpError often means the job started but the function returned early
      const isBackgroundJobError =
        error instanceof Error &&
        (error.name === 'FunctionsHttpError' || // Edge function started background job
          error.name === 'FunctionsFetchError' || // Fetch failed but job may have started
          error.message.includes('fetch') ||
          error.message.includes('network') ||
          error.message.includes('timeout') ||
          error.message.toLowerCase().includes('non-2xx') ||
          error.name === 'AbortError')

      setModalType(isBackgroundJobError ? 'success' : 'error')

      if (isBackgroundJobError) {
        // For background job errors, the report is still being generated
        setModalMessage(
          `Your ${
            hearingReports.find(type => type.value === data.reportType)?.label
          } generation has been started. The process is running in the background, and you'll receive an email at ${data.recipientEmails.join(', ')} when it's ready. This may take several minutes for large reports.`
        )
      } else {
        // For actual data errors
        if (data.reportType === 'school-wide-hearing-reports') {
          setModalMessage(
            `No hearing screenings found for the ${data.academicYear} academic year. Please ensure hearing screenings have been completed before generating this report.`
          )
        } else if (data.reportType === 'school-summary-hearing-report') {
          setModalMessage(
            `No hearing screening data found for the ${data.academicYear} academic year. Please ensure screenings have been completed before generating the school summary report.`
          )
        } else {
          setModalMessage('Failed to generate report. Please try again.')
        }
      }

      setIsSuccessModalOpen(true)
    }
  }

  const handleClearForm = () => {
    form.reset()
  }

  const handleGoBackToReports = () => {
    setIsSuccessModalOpen(false)
    setModalType('success')
    setModalMessage('')
    navigate(paths.reports.hub(currentSchool?.id))
  }

  const handleStayOnPage = () => {
    setIsSuccessModalOpen(false)
    setModalType('success')
    setModalMessage('')
    form.reset({
      reportType: '',
      academicYear: currentAcademicYear,
      recipientEmails: user?.email ? [user.email] : [],
      password: defaultReportPassword,
    })
  }

  const handleCloseModal = () => {
    setIsSuccessModalOpen(false)
    setModalType('success')
    setModalMessage('')
  }

  return (
    <TooltipProvider>
      <Card className='w-full max-w-full overflow-hidden bg-white border border-gray-200 shadow-sm'>
        <CardHeader className='px-4 pb-4 sm:pb-6 sm:px-6'>
          <CardTitle className='text-lg font-semibold text-gray-900 sm:text-xl'>
            Generate School Wide Hearing Report
          </CardTitle>
          <p className='mt-2 text-sm leading-relaxed text-gray-600'>
            Create comprehensive hearing screening reports for all students
          </p>
        </CardHeader>
        <CardContent className='px-4 space-y-6 sm:px-6'>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
              <FormField
                control={form.control}
                name='academicYear'
                render={({ field }) => (
                  <FormItem className='w-full max-w-full space-y-3'>
                    <FormLabel className='text-sm font-medium text-gray-700'>
                      Select Academic Year
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select academic year' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {academicYears.map(year => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='reportType'
                render={({ field }) => (
                  <FormItem className='space-y-3'>
                    <FormLabel className='text-sm font-medium text-gray-700'>
                      Select Type of Report
                    </FormLabel>
                    <FormControl>
                      <div className='space-y-4'>
                        <div className='space-y-3'>
                          <div className='grid grid-cols-1 gap-3 lg:grid-cols-2'>
                            {hearingReports.map(type => {
                              const Icon = type.icon
                              const isSelected = field.value === type.value
                              return (
                                <Tooltip key={type.value}>
                                  <TooltipTrigger asChild>
                                    <div
                                      onClick={() => {
                                        if (isSelected) {
                                          field.onChange('')
                                        } else {
                                          field.onChange(type.value)
                                        }
                                      }}
                                      className={`
                            relative cursor-pointer rounded-lg border-2 p-3 sm:p-4 transition-all duration-200 w-full
                            ${
                              isSelected
                                ? 'border-blue-600 bg-blue-50 shadow-sm'
                                : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                            }
                          `}>
                                      <div className='flex items-start w-full space-x-3'>
                                        <div
                                          className={`
                              flex-shrink-0 p-2 rounded-lg
                              ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}
                            `}>
                                          <Icon className='w-4 h-4' />
                                        </div>
                                        <div className='flex-1 min-w-0 overflow-hidden'>
                                          <h3
                                            className={`
                                text-sm font-medium leading-tight truncate
                                ${isSelected ? 'text-blue-900' : 'text-gray-900'}
                              `}>
                                            {type.label}
                                          </h3>
                                          <p
                                            className={`
                                text-xs mt-1 leading-tight
                                ${isSelected ? 'text-blue-700' : 'text-gray-500'}
                              `}>
                                            {type.description}
                                          </p>
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <div className='absolute top-2 right-2'>
                                          <div className='w-2 h-2 bg-blue-600 rounded-full'></div>
                                        </div>
                                      )}
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent side='top' className='max-w-xs'>
                                    <p>{type.tooltip}</p>
                                  </TooltipContent>
                                </Tooltip>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='recipientEmails'
                render={({ field }) => (
                  <FormItem className='w-full max-w-full space-y-3'>
                    <FormControl>
                      <MultiEmailInput
                        recipientEmails={field.value}
                        onChange={field.onChange}
                        emailHistory={emailHistory}
                        removableEmails={removableEmails}
                        onDeleteSuggestion={removeEmail}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem className='w-full max-w-full space-y-3'>
                    <FormControl>
                      <ReportPasswordInput password={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className='flex flex-col w-full gap-3 pt-6 sm:flex-row'>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      variant='outline'
                      onClick={handleClearForm}
                      className='w-full h-9'
                      disabled={isSubmitting}>
                      Clear Form
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Reset all form fields to start over</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='submit'
                      variant='default'
                      className='w-full text-white bg-blue-600 h-9 hover:bg-blue-700'
                      disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <LoadingSpinner size='sm' className='mr-2' />
                          Sending...
                        </>
                      ) : (
                        'Send Reports'
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Create and email hearing screening reports</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Success/Error Modal */}
      <Dialog open={isSuccessModalOpen} onOpenChange={() => {}}>
        <DialogContent className='mx-auto'>
          <div className='flex flex-col items-center space-y-6 text-center'>
            <div className='flex justify-center'>
              {modalType === 'success' ? (
                <CheckCircle className='w-16 h-16 text-green-600' />
              ) : (
                <XCircle className='w-16 h-16 text-red-600' />
              )}
            </div>

            <div className='space-y-2'>
              <DialogTitle className='text-2xl font-semibold text-gray-900'>
                {modalType === 'success' ? 'Report Generation Started!' : 'Error Generating Report'}
              </DialogTitle>
              <DialogDescription className='text-base leading-relaxed text-gray-600'>
                {modalMessage}
              </DialogDescription>
            </div>

            <div className='flex flex-col w-full gap-3 sm:flex-row sm:w-auto'>
              {modalType === 'success' ? (
                <>
                  <Button
                    onClick={handleStayOnPage}
                    className='w-full px-6 py-2 sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground'>
                    <Plus className='w-4 h-4' />
                    Generate Another Report
                  </Button>
                  <Button
                    onClick={handleGoBackToReports}
                    variant='outline'
                    className='w-full px-6 py-2 sm:w-auto'>
                    <List className='w-4 h-4' />
                    Back to Reports
                  </Button>
                </>
              ) : (
                <Button
                  onClick={handleCloseModal}
                  className='w-full px-6 py-2 sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground'>
                  Try Again
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default HearingReportGenerationForm
