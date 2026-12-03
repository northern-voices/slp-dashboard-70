import { Fragment, type ReactNode } from 'react'
import { Document, Image, View } from '@react-pdf/renderer'
import { compassStyles as s } from './compassPdfStyles'
import type { CompassReportData, CompassReportRow } from './compassReportData'
import {
  GoalCard,
  PageIntro,
  PdfText,
  ReportPage,
  ReportTable,
  SectionHeading,
  SupportCard,
} from './CompassPdfParts'

// Served from public/compass-logo.png
const LOGO_SRC = '/compass-logo.png'

const toCells = (rows: CompassReportRow[]) => rows.map(row => [row.label, row.text])

// Compass Student Communication Profile, laid out like the sample report:
// page 1 student information, then 02 overview, 03 support, 04 plan.
// Each of 02–04 starts on a new page and is left out entirely when empty.
const CompassProfilePdf = ({ data }: { data: CompassReportData }) => {
  // Page 02 numbers only the subsections it shows, so there are no gaps
  const overviewSections: { heading: string; body: ReactNode }[] = []

  if (data.aboutMe) {
    overviewSections.push({
      heading: 'About me',
      body: (
        <View style={s.box}>
          <PdfText style={s.boxLabel}>
            My strengths, interests, favorite activities, and meaningful relationships
          </PdfText>
          <PdfText style={s.paragraph}>{data.aboutMe}</PdfText>
        </View>
      ),
    })
  }

  if (data.communicationModes.length > 0) {
    overviewSections.push({
      heading: 'How I (currently) communicate',
      body: (
        <ReportTable
          columns={[
            { header: 'Communication method', width: '34%' },
            { header: 'How I use it', width: '66%' },
          ]}
          rows={toCells(data.communicationModes)}
        />
      ),
    })
  }

  if (data.communicationFunctions.length > 0) {
    overviewSections.push({
      heading: 'What I (currently) communicate',
      body: (
        <ReportTable
          columns={[
            { header: 'Communication purpose', width: '34%' },
            { header: 'What this looks like', width: '66%' },
          ]}
          rows={toCells(data.communicationFunctions)}
        />
      ),
    })
  }

  const hasPlanPage = Boolean(data.plan) || data.goals.length > 0 || data.actionItems.length > 0

  return (
    <Document
      title={`Compass Student Communication Profile${data.studentName ? ` - ${data.studentName}` : ''}`}
      author='Northern Voices Speech Services'>
      {/* ── 01 · Student information ── */}
      <ReportPage studentName={data.studentName}>
        <Image src={LOGO_SRC} style={s.logo} />
        <PdfText style={s.reportTitle}>STUDENT COMMUNICATION PROFILE</PdfText>
        <PdfText style={s.reportTagline}>
          A person-centred snapshot of communication, participation and meaningful next steps.
        </PdfText>

        <SectionHeading>Student information</SectionHeading>
        <ReportTable
          columns={[
            { header: 'Field', width: '32%' },
            { header: 'Details', width: '68%' },
          ]}
          rows={toCells(data.studentInfo)}
        />

        {data.diagnoses ? (
          <>
            <SectionHeading>Diagnoses & clinical considerations</SectionHeading>
            <PdfText style={s.paragraph}>{data.diagnoses}</PdfText>
          </>
        ) : null}

        {data.supportTeam.length > 0 ? (
          <>
            <SectionHeading>Student support team</SectionHeading>
            <ReportTable
              columns={[
                { header: 'Team member', width: '43%' },
                { header: 'Support provided', width: '57%' },
              ]}
              rows={toCells(data.supportTeam)}
            />
          </>
        ) : null}

        {data.priorities.length > 0 ? (
          <>
            <SectionHeading>What matters most</SectionHeading>
            <PdfText style={s.sectionHint}>
              Priorities identified by Client, Family, and Team
            </PdfText>
            {data.priorities.map(priority => (
              <PdfText key={priority.number} style={s.priorityLine}>
                <PdfText style={s.priorityNumber}>{`${priority.number}   `}</PdfText>
                <PdfText style={s.priorityText}>{priority.text}</PdfText>
                {priority.identifiedBy ? (
                  <PdfText
                    style={s.priorityBy}>{`   —  Identified by ${priority.identifiedBy}`}</PdfText>
                ) : null}
              </PdfText>
            ))}
          </>
        ) : null}
      </ReportPage>

      {/* ── 02 · Communication overview ── */}
      {overviewSections.length > 0 ? (
        <ReportPage studentName={data.studentName}>
          <PageIntro
            title='Communication overview'
            subtitle='My strengths, interests, and the ways I communicate.'
          />
          {overviewSections.map((section, index) => (
            <Fragment key={section.heading}>
              <SectionHeading>{`${index + 1}. ${section.heading}`}</SectionHeading>
              {section.body}
            </Fragment>
          ))}
        </ReportPage>
      ) : null}

      {/* ── 03 · Support recommendations ── */}
      {data.supportCards.length > 0 ? (
        <ReportPage studentName={data.studentName}>
          <PageIntro
            eyebrow='03 / Support recommendations'
            title='How You Can Support Me'
            subtitle='Practical strategies to support communication and participation throughout the school day.'
          />
          {data.supportCards.map((card, index) => (
            <SupportCard key={card.title} card={card} index={index} />
          ))}
        </ReportPage>
      ) : null}

      {/* ── 04 · Clinical direction ── */}
      {hasPlanPage ? (
        <ReportPage studentName={data.studentName}>
          <PageIntro
            eyebrow='04 / Clinical direction'
            title='My communication plan'
            subtitle='A collaborative plan connecting meaningful priorities with practical, observable next steps.'
          />

          {data.plan ? (
            <View style={[s.box, s.boxWithBar]}>
              <PdfText style={s.paragraph}>{data.plan}</PdfText>
            </View>
          ) : null}

          {data.goals.length > 0 ? (
            <>
              <SectionHeading>My communication goals</SectionHeading>
              {data.goals.map(goal => (
                <GoalCard key={goal.number} goal={goal} />
              ))}
            </>
          ) : null}

          {data.actionItems.length > 0 ? (
            <>
              <SectionHeading>Action items & next steps</SectionHeading>
              <ReportTable
                columns={[
                  { header: 'Action item', width: '53%' },
                  { header: 'Assigned to', width: '25%' },
                  { header: 'Status', width: '22%' },
                ]}
                rows={data.actionItems.map(item => [
                  `${item.number}  ${item.description}`,
                  item.assignedTo,
                  item.status,
                ])}
              />
              <PdfText style={s.closingNote}>
                Progress is reflected in access, participation, implementation and emerging
                communication opportunities—not only whether an action item is marked complete.
              </PdfText>
            </>
          ) : null}
        </ReportPage>
      ) : null}
    </Document>
  )
}

export default CompassProfilePdf
