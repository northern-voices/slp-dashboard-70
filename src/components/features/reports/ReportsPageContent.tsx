import { User, Ear, Building2, Target, ChevronRight, ClipboardEdit } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ElementType } from 'react'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { paths } from '@/lib/paths'
import { canUseProgram, type ProgramKey } from '@/constants/programs'

type ColorKey = 'purple' | 'blue' | 'orange'
type ReportRouteBuilder = (schoolId: string | null | undefined) => string

const colorStyles: Record<
  ColorKey,
  {
    dot: string
    iconBg: string
    iconText: string
    schoolIconBg: string
    schoolIconText: string
    badge: string
  }
> = {
  purple: {
    dot: 'bg-purple-500',
    iconBg: 'bg-purple-100',
    iconText: 'text-purple-600',
    schoolIconBg: 'bg-purple-50',
    schoolIconText: 'text-purple-400',
    badge: 'bg-purple-100 text-purple-700',
  },
  blue: {
    dot: 'bg-blue-500',
    iconBg: 'bg-blue-100',
    iconText: 'text-blue-600',
    schoolIconBg: 'bg-blue-50',
    schoolIconText: 'text-blue-400',
    badge: 'bg-blue-100 text-blue-700',
  },
  orange: {
    dot: 'bg-orange-500',
    iconBg: 'bg-orange-100',
    iconText: 'text-orange-600',
    schoolIconBg: 'bg-orange-50',
    schoolIconText: 'text-orange-400',
    badge: 'bg-orange-100 text-orange-700',
  },
}

const sections: {
  label: string
  program: ProgramKey
  color: ColorKey
  individual: { description: string; route: ReportRouteBuilder; Icon: ElementType }
  schoolWide: { description: string; route: ReportRouteBuilder }
}[] = [
  {
    label: 'Speech Reports',
    program: 'speech',
    color: 'purple',
    individual: {
      description: 'Generate a speech screening report for a specific student',
      route: paths.reports.speech,
      Icon: User,
    },
    schoolWide: {
      description: 'Aggregate speech screening results across all students',
      route: paths.reports.schoolWideSpeech,
    },
  },
  {
    label: 'Hearing Reports',
    program: 'hearing',
    color: 'blue',
    individual: {
      description: 'Generate a hearing screening report for a specific student',
      route: paths.reports.hearing,
      Icon: Ear,
    },
    schoolWide: {
      description: 'Aggregate hearing screening results across all students',
      route: paths.reports.schoolWideHearing,
    },
  },
  {
    label: 'Goal Sheets - Following Cycles Approach',
    program: 'speech',
    color: 'orange',
    individual: {
      description: 'Print or export goal sheets for a specific student',
      route: paths.reports.goalSheets,
      Icon: Target,
    },
    schoolWide: {
      description: 'Export combined goal sheets for all students',
      route: paths.reports.schoolWideGoalSheet,
    },
  },
  {
    label: 'Customizable Goal Sheets',
    program: 'speech',
    color: 'orange',
    individual: {
      description: 'Start a new free-form goal sheet for a student',
      route: paths.reports.customGoalSheetsCreate,
      Icon: ClipboardEdit,
    },
    schoolWide: {
      description: 'Browse and manage saved customizable goal sheets',
      route: paths.reports.customGoalSheets,
    },
  },
]

const ReportsPageContent = () => {
  const navigate = useNavigate()
  const { userProfile } = useOrganization()
  const { currentSchool } = useCurrentSchool()

  const userRole = userProfile?.role ?? null

  const visibleSections = sections.filter(section => canUseProgram(section.program, userRole))

  return (
    <div className='w-full min-h-screen overflow-hidden'>
      <div className='pb-8 space-y-8'>
        <h1 className='text-xl font-semibold text-gray-900 sm:text-2xl lg:text-3xl'>Reports</h1>

        <div className='space-y-8'>
          {visibleSections.map(({ label, color, individual, schoolWide }) => {
            const style = colorStyles[color]

            return (
              <div key={label} className='space-y-3'>
                {/* Section Header */}
                <div className='flex items-center gap-2'>
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${style.dot}`} />
                  <h2 className='text-xs font-semibold tracking-wider text-gray-500 uppercase'>
                    {label}
                  </h2>
                </div>

                <div className='grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6'>
                  {/* Individual Card */}
                  <button
                    type='button'
                    onClick={() => navigate(individual.route(currentSchool?.id))}
                    className='p-5 text-left transition-all bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:border-gray-200 group'>
                    <div className='flex items-start gap-4'>
                      <div
                        className={`flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-lg ${style.iconBg}`}>
                        <individual.Icon className={`w-5 h-5 ${style.iconText}`} />
                      </div>

                      <div className='flex-1 min-w-0'>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mb-1.5 ${style.badge}`}>
                          <User className='w-3 h-3' />
                          Individual
                        </span>

                        <p className='text-sm font-semibold text-gray-900'>{label}</p>
                        <p className='text-xs text-gray-500 mt-0.5'>{individual.description}</p>
                      </div>
                      <ChevronRight className='flex-shrink-0 w-4 h-4 mt-1 text-gray-300 transition-colors group-hover:text-gray-500' />
                    </div>
                  </button>

                  {/* School-wide Card */}
                  <button
                    type='button'
                    onClick={() => navigate(schoolWide.route(currentSchool?.id))}
                    className='p-5 text-left transition-all bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:border-gray-200 group'>
                    <div className='flex items-start gap-4'>
                      <div
                        className={`flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-lg ${style.schoolIconBg}`}>
                        <Building2 className={`w-5 h-5 ${style.schoolIconText}`} />
                      </div>

                      <div className='flex-1 min-w-0'>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mb-1.5 ${style.badge}`}>
                          <Building2 className='w-3 h-3' />
                          School-wide
                        </span>

                        <p className='text-sm font-semibold text-gray-900'>{label}</p>
                        <p className='text-xs text-gray-500 mt-0.5'>{schoolWide.description}</p>
                      </div>

                      <ChevronRight className='flex-shrink-0 w-4 h-4 mt-1 text-gray-300 transition-colors group-hover:text-gray-500' />
                    </div>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default ReportsPageContent
