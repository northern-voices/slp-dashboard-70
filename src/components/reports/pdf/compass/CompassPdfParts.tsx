import type { ComponentProps, ReactNode } from 'react'
import { Page, Text, View } from '@react-pdf/renderer'
import { compassColors, compassStyles as s } from './compassPdfStyles'
import type { CompassReportGoal, CompassReportSupportCard } from './compassReportData'

// ── Text ─────────────────────────────────────────────────────

// react-pdf breaks long words with a hyphen by default ("Com-munication");
// the sample report never does. Set per text block rather than with
// Font.registerHyphenationCallback, which would change every PDF in the app.
const keepWordsWhole = (word: string) => [word]

export const PdfText = (props: ComponentProps<typeof Text>) => (
  <Text hyphenationCallback={keepWordsWhole} {...props} />
)

// ── Page frame ───────────────────────────────────────────────

// Cream paper with the running header and footer. Content that overflows
// continues on a new page with the same header and footer (`fixed`).
export const ReportPage = ({
  studentName,
  children,
}: {
  studentName: string
  children: ReactNode
}) => (
  <Page size='LETTER' style={s.page}>
    <PdfText style={s.pageHeader} fixed>
      NORTHERN VOICES / COMPASS
    </PdfText>

    {children}

    <PdfText style={s.pageFooter} fixed>
      {['NVSS Compass  •  Student Communication Profile', studentName]
        .filter(Boolean)
        .join('  |  ')}
    </PdfText>
  </Page>
)

// ── Headings ─────────────────────────────────────────────────

// "03 / Support recommendations", then the page title and subtitle
export const PageIntro = ({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string
  title: string
  subtitle: string
}) => (
  <View>
    {eyebrow ? <PdfText style={s.eyebrow}>{eyebrow}</PdfText> : null}
    <PdfText style={s.pageTitle}>{title}</PdfText>
    <PdfText style={s.pageSubtitle}>{subtitle}</PdfText>
  </View>
)

// minPresenceAhead moves the heading to the next page rather than leaving it
// alone at the bottom of a page, cut off from its content
export const SectionHeading = ({ children }: { children: string }) => (
  <PdfText style={s.sectionHeading} minPresenceAhead={48}>
    {children}
  </PdfText>
)

// ── Table ────────────────────────────────────────────────────

export interface ReportTableColumn {
  header: string
  width: string // e.g. '32%'
}

// Olive header row, then rows alternating white and grey. The first column is
// the row's label (bold, olive). A row is never split across two pages.
export const ReportTable = ({
  columns,
  rows,
}: {
  columns: ReportTableColumn[]
  rows: string[][]
}) => {
  const lastColumn = columns.length - 1

  return (
    <View style={s.table}>
      <View style={s.tableHeaderRow} minPresenceAhead={24}>
        {columns.map((column, index) => (
          <View
            key={column.header}
            style={[
              s.tableCell,
              { width: column.width },
              index < lastColumn ? s.tableHeaderDivider : undefined,
            ]}>
            <PdfText style={s.tableHeaderText}>{column.header}</PdfText>
          </View>
        ))}
      </View>

      {rows.map((cells, rowIndex) => (
        <View
          key={rowIndex}
          style={[s.tableRow, rowIndex % 2 === 1 ? s.tableRowStriped : undefined]}
          wrap={false}>
          {cells.map((cell, cellIndex) => (
            <View
              key={cellIndex}
              style={[
                s.tableCell,
                { width: columns[cellIndex].width },
                cellIndex < lastColumn ? s.tableCellDivider : undefined,
              ]}>
              <PdfText style={cellIndex === 0 ? s.tableLabelText : s.tableCellText}>{cell}</PdfText>
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

// ── Cards ────────────────────────────────────────────────────

// "How you can support me": the side bar and background alternate, as in the sample
export const SupportCard = ({ card, index }: { card: CompassReportSupportCard; index: number }) => {
  const isEven = index % 2 === 0

  return (
    <View style={s.card} wrap={false}>
      <View
        style={[s.cardBar, { backgroundColor: isEven ? compassColors.olive : compassColors.rust }]}
      />
      <View
        style={[
          s.cardBody,
          { backgroundColor: isEven ? compassColors.stripe : compassColors.cardAlt },
        ]}>
        <PdfText style={s.cardTitle}>{card.title}</PdfText>
        <PdfText style={s.cardText}>{card.text}</PdfText>
      </View>
    </View>
  )
}

// "Goal 01 · Communicating needs & choices", then the full goal
export const GoalCard = ({ goal }: { goal: CompassReportGoal }) => (
  <View style={s.goal} wrap={false}>
    <View style={s.goalNumberBlock}>
      <PdfText style={s.goalNumberText}>{goal.number}</PdfText>
    </View>
    <View style={s.goalBody}>
      <PdfText style={s.goalTitle}>
        {goal.title ? `Goal ${goal.number} · ${goal.title}` : `Goal ${goal.number}`}
      </PdfText>
      {goal.objective ? <PdfText style={s.paragraph}>{goal.objective}</PdfText> : null}
    </View>
  </View>
)
