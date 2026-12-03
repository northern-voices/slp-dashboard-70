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
