import { format, isValid } from 'date-fns'
import { buildCompassReportData } from '@/components/reports/pdf/compass/compassReportData'
import type { CompassProfileWithItems } from '@/types/compass'
import { parseDateSafely } from '@/utils/dateUtils'

// Builds the Compass PDF in the browser and downloads it.
// The PDF library is loaded only when someone clicks Download, keeping it out
// of the main bundle (same approach as exportCustomizableGoalSheetPdf).
export const exportCompassProfilePdf = async (profile: CompassProfileWithItems) => {
  const [{ pdf }, { default: CompassProfilePdf }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('@/components/reports/pdf/compass/CompassProfilePdf'),
  ])

  const data = buildCompassReportData(profile)
  const blob = await pdf(<CompassProfilePdf data={data} />).toBlob()

  // e.g. "Jordan Martin - Compass Profile - 7 Nov 2026.pdf"
  const reportDate = parseDateSafely(profile.report_date)
  const fileName = [
    data.studentName || 'Student',
    'Compass Profile',
    isValid(reportDate) ? format(reportDate, 'd MMM yyyy') : null,
  ]
    .filter(Boolean)
    .join(' - ')

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}
