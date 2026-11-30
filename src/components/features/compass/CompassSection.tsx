import type { ReactNode } from 'react'
import { FileText, Lock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AutosaveTextarea } from './CompassAutosaveFields'
import { toNullable } from './compassFormUtils'

interface CompassSectionProps {
  code: string
  title: string
  description?: string
  children: ReactNode
}

// One blueprint section (A1, A2, B01…) as a card
export const CompassSection = ({ code, title, description, children }: CompassSectionProps) => (
  <Card>
    <CardHeader className='space-y-1'>
      <p className='text-xs font-semibold tracking-wider uppercase text-primary'>{code}</p>
      <CardTitle className='text-xl'>{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent className='space-y-4'>{children}</CardContent>
  </Card>
)

interface PrivateReportColumnsProps {
  privateContent: ReactNode
  reportContent: ReactNode
}

// Side-by-side "Private · SLP notes" (never printed) and "Shown on report" columns
export const PrivateReportColumns = ({ privateContent, reportContent }: PrivateReportColumnsProps) => (
  <div className='grid gap-4 md:grid-cols-2'>
    <div className='p-3 space-y-3 border border-dashed rounded-md border-amber-300 bg-amber-50/60'>
      <p className='flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-amber-800'>
        <Lock className='w-3.5 h-3.5' />
        Private · SLP notes
      </p>
      {privateContent}
    </div>
    <div className='p-3 space-y-3 border rounded-md border-primary/30 bg-primary/5'>
      <p className='flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-primary'>
        <FileText className='w-3.5 h-3.5' />
        Shown on report
      </p>
      {reportContent}
    </div>
  </div>
)

interface PrivateReportTextareasProps {
  idPrefix: string
  privateValue: string | null
  reportValue: string | null
  onSavePrivate: (value: string | null) => void
  onSaveReport: (value: string | null) => void
  placeholder: string
  privatePlaceholder?: string
}

// The common A2 / B01 / D pattern: one private textarea and one report textarea
export const PrivateReportTextareas = ({
  idPrefix,
  privateValue,
  reportValue,
  onSavePrivate,
  onSaveReport,
  placeholder,
  privatePlaceholder = placeholder,
}: PrivateReportTextareasProps) => (
  <PrivateReportColumns
    privateContent={
      <AutosaveTextarea
        id={`${idPrefix}-private`}
        aria-label='Private SLP notes'
        rows={5}
        className='bg-white'
        placeholder={privatePlaceholder}
        value={privateValue}
        onSave={value => onSavePrivate(toNullable(value))}
      />
    }
    reportContent={
      <AutosaveTextarea
        id={`${idPrefix}-report`}
        aria-label='Report content'
        rows={5}
        className='bg-white'
        placeholder={placeholder}
        value={reportValue}
        onSave={value => onSaveReport(toNullable(value))}
      />
    }
  />
)
