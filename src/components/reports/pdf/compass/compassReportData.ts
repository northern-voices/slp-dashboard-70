import { format, isValid } from 'date-fns'
import {
  COMMUNICATION_FUNCTION_OPTIONS,
  COMMUNICATION_MODE_OPTIONS,
  SUPPORT_CATEGORY_OPTIONS,
  type CompassActionStatus,
  type CompassProfileWithItems,
} from '@/types/compass'
import { dateUtils, parseDateSafely } from '@/utils/dateUtils'

// Print-ready data for the Compass PDF.
// Built from a profile's report fields only. Private notes are never copied in,
// so the PDF components can't print them by mistake.

// A two-column table row, e.g. "Speech" | "I occasionally say short phrases…"
export interface CompassReportRow {
  label: string
  text: string
}

export interface CompassReportPriority {
  number: string // '01', '02', …
  text: string
  identifiedBy: string
}

export interface CompassReportSupportCard {
  title: string
  text: string
}

export interface CompassReportGoal {
  number: string
  title: string
  objective: string
}

export interface CompassReportActionItem {
  number: string
  description: string
  assignedTo: string
  status: string
}

export interface CompassReportData {
  studentName: string
  studentInfo: CompassReportRow[]
  diagnoses: string | null
  supportTeam: CompassReportRow[] // label = team member, text = support provided
  priorities: CompassReportPriority[]
  aboutMe: string | null
  communicationModes: CompassReportRow[] // label = method, text = how I use it
  communicationFunctions: CompassReportRow[] // label = purpose, text = what this looks like
  supportCards: CompassReportSupportCard[]
  plan: string | null
  goals: CompassReportGoal[]
  actionItems: CompassReportActionItem[]
}

// ── Wording rules ────────────────────────────────────────────

// Printed in the student information table when a field was left blank
const BLANK = '—'

// Added after the clinician's name, as in the sample report
const CLINICIAN_TITLE = 'Speech-Language Pathologist'

// The report writes statuses in sentence case ("In progress"), unlike the form
const REPORT_STATUS_LABELS: Record<CompassActionStatus, string> = {
  to_be_completed: 'To be completed',
  in_progress: 'In progress',
  completed: 'Completed',
}

// Trimmed text, or null when there's nothing to print
const textOrNull = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

// 'YYYY-MM-DD' → '14 March 2016'
const formatReportDate = (value: string | null | undefined): string | null => {
  if (!value) return null
  const date = parseDateSafely(value)
  return isValid(date) ? format(date, 'd MMMM yyyy') : null
}

// 0 → '01', 9 → '10'
const itemNumber = (index: number): string => String(index + 1).padStart(2, '0')

// One table row per ticked checkbox, in the form's order. "Other" prints the
// name the clinician typed for it, falling back to "Other".
// NoInfer: K comes from the options list only, not from the keys of `entries`
// (which also holds `other_label`).
const checkedRows = <K extends string>(
  options: readonly { value: K; label: string }[],
  entries: Partial<Record<NoInfer<K>, { checked: boolean; notes: string }>>,
  otherLabel: string | undefined
): CompassReportRow[] =>
  options.flatMap(option => {
    const entry = entries[option.value]
    if (!entry?.checked) return []

    const label = option.value === 'other' ? (textOrNull(otherLabel) ?? option.label) : option.label
    return [{ label, text: textOrNull(entry.notes) ?? '' }]
  })

// ── Builder ──────────────────────────────────────────────────

export const buildCompassReportData = (profile: CompassProfileWithItems): CompassReportData => {
  const studentName = textOrNull(profile.student_name) ?? ''
  const clinicianName = textOrNull(profile.clinician_name)
  const guardianNames = profile.guardians.flatMap(guardian => textOrNull(guardian.name) ?? [])

  const studentInfo: CompassReportRow[] = [
    { label: 'Student', text: studentName || BLANK },
    { label: 'School', text: textOrNull(profile.school_name) ?? BLANK },
    { label: 'Date of birth', text: formatReportDate(profile.date_of_birth) ?? BLANK },
    { label: 'Date of evaluation', text: formatReportDate(profile.date_of_evaluation) ?? BLANK },
    {
      label: 'Age at evaluation',
      text: dateUtils.formatAgeAt(profile.date_of_birth, profile.date_of_evaluation) ?? BLANK,
    },
    { label: 'Date of report', text: formatReportDate(profile.report_date) ?? BLANK },
    {
      label: 'Clinician',
      text: clinicianName ? `${clinicianName}, ${CLINICIAN_TITLE}` : BLANK,
    },
    { label: 'Parent(s) / Guardian(s)', text: guardianNames.join(', ') || BLANK },
    { label: 'Language(s)', text: textOrNull(profile.languages) ?? BLANK },
  ]

  return {
    studentName,
    studentInfo,
    diagnoses: textOrNull(profile.diagnoses_report),

    // Name and role only: contact details stay off the report
    supportTeam: profile.support_team.flatMap(member => {
      const name = textOrNull(member.name_or_org)
      return name ? [{ label: name, text: textOrNull(member.role) ?? '' }] : []
    }),

    priorities: profile.priorities
      .flatMap(priority => {
        const text = textOrNull(priority.text)
        return text ? [{ text, identifiedBy: textOrNull(priority.identified_by) ?? '' }] : []
      })
      .map((priority, index) => ({ number: itemNumber(index), ...priority })),

    aboutMe: textOrNull(profile.about_me_report),

    communicationModes: checkedRows(
      COMMUNICATION_MODE_OPTIONS,
      profile.communication_modes_report,
      profile.communication_modes_report.other_label
    ),

    communicationFunctions: checkedRows(
      COMMUNICATION_FUNCTION_OPTIONS,
      profile.communication_functions_report,
      profile.communication_functions_report.other_label
    ),

    // Only selected categories that have report text: a card with no text says nothing
    supportCards: SUPPORT_CATEGORY_OPTIONS.flatMap(option => {
      const entry = profile.support_categories[option.value]
      const text = textOrNull(entry?.report_content)
      return entry?.selected && text ? [{ title: option.label, text }] : []
    }),

    plan: textOrNull(profile.plan_report),

    // Title and full goal only: goal notes are private
    goals: profile.goals
      .flatMap(goal => {
        const title = textOrNull(goal.title)
        const objective = textOrNull(goal.objective)
        return title || objective ? [{ title: title ?? '', objective: objective ?? '' }] : []
      })
      .map((goal, index) => ({ number: itemNumber(index), ...goal })),

    actionItems: profile.action_items
      .flatMap(item => {
        const description = textOrNull(item.description)
        return description
          ? [
              {
                description,
                assignedTo: textOrNull(item.assigned_to) ?? '',
                status: item.status ? REPORT_STATUS_LABELS[item.status] : '',
              },
            ]
          : []
      })
      .map((item, index) => ({ number: itemNumber(index), ...item })),
  }
}
