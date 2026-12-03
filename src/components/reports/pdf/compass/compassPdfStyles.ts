import { Font, StyleSheet } from '@react-pdf/renderer'

// The sample report is set in a serif throughout. Loaded from Google Fonts,
// like the fonts in ../shared/reportBannerChrome.tsx
Font.register({
  family: 'Noto Serif',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/notoserif/v33/ga6iaw1J5X9T9RW6j9bNVls-hfgvz8JcMofYTa32J4wsL2JAlAhZqFCjwA.ttf',
      fontWeight: 400,
    },
    {
      src: 'https://fonts.gstatic.com/s/notoserif/v33/ga6saw1J5X9T9RW6j9bNfFIMZhhWnFTyNZIQD1-_FXP0RgnaOg9MYBNLg8cP.ttf',
      fontWeight: 400,
      fontStyle: 'italic',
    },
    {
      src: 'https://fonts.gstatic.com/s/notoserif/v33/ga6iaw1J5X9T9RW6j9bNVls-hfgvz8JcMofYTa32J4wsL2JAlAhZT1ejwA.ttf',
      fontWeight: 700,
    },
  ],
})

// Colours taken from the sample report
export const compassColors = {
  paper: '#f8f7f2', // cream page
  ink: '#2b2a26', // body text
  muted: '#7b7a72', // subtitles, footer
  olive: '#646b4f', // table headers, section headings, goal numbers
  rust: '#b0634a', // eyebrows, priority numbers, every other card bar
  stripe: '#efeee8', // striped rows, boxes, cards
  cardAlt: '#f3f2ec', // every other support card
  rule: '#dddbd2', // table lines
  white: '#ffffff',
}

const c = compassColors
const SIDE_MARGIN = 58

export const compassStyles = StyleSheet.create({
  page: {
    backgroundColor: c.paper,
    paddingTop: 58,
    paddingBottom: 64,
    paddingHorizontal: SIDE_MARGIN,
    fontFamily: 'Noto Serif',
    fontSize: 9.5,
    lineHeight: 1.45,
    color: c.ink,
  },

  // ── Running header and footer (repeat on every page) ──
  pageHeader: {
    position: 'absolute',
    top: 28,
    left: SIDE_MARGIN,
    right: SIDE_MARGIN,
    textAlign: 'right',
    fontSize: 6.5,
    fontWeight: 700,
    letterSpacing: 0.6,
    color: c.olive,
  },
  pageFooter: {
    position: 'absolute',
    bottom: 28,
    left: SIDE_MARGIN,
    right: SIDE_MARGIN,
    textAlign: 'right',
    fontSize: 6,
    letterSpacing: 0.5,
    color: c.muted,
    textTransform: 'uppercase',
  },

  // ── Page 1 title block ──
  logo: { width: 76, alignSelf: 'center', marginBottom: 10 },
  // Large text sets its own lineHeight: react-pdf turns the page's 1.45 into a
  // fixed height based on the 9.5pt body text, which is too short for a title
  reportTitle: {
    fontSize: 20,
    lineHeight: 1.25,
    textAlign: 'center',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  reportTagline: { fontSize: 8.5, textAlign: 'center', color: c.muted, marginBottom: 6 },

  // ── Intro on pages 02–04 ──
  eyebrow: {
    fontSize: 7.5,
    fontWeight: 700,
    letterSpacing: 0.4,
    color: c.rust,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  pageTitle: { fontSize: 16.5, lineHeight: 1.25, fontWeight: 700, marginBottom: 4 },
  pageSubtitle: { fontSize: 8.5, color: c.muted, marginBottom: 6 },

  // ── Headings and text ──
  sectionHeading: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 0.3,
    color: c.olive,
    textTransform: 'uppercase',
    marginTop: 14,
    marginBottom: 7,
  },
  sectionHint: { fontSize: 8.5, color: c.muted, marginBottom: 6 },
  paragraph: { fontSize: 9.5, lineHeight: 1.55 },

  // ── Tables ──
  table: { borderBottomWidth: 0.75, borderBottomColor: c.rule },
  tableHeaderRow: { flexDirection: 'row', backgroundColor: c.olive },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: c.white,
    borderTopWidth: 0.75,
    borderTopColor: c.rule,
  },
  tableRowStriped: { backgroundColor: c.stripe },
  tableCell: { paddingVertical: 5, paddingHorizontal: 7, justifyContent: 'center' },
  tableHeaderDivider: { borderRightWidth: 0.75, borderRightColor: c.white },
  tableCellDivider: { borderRightWidth: 0.75, borderRightColor: c.rule },
  tableHeaderText: {
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.3,
    color: c.white,
    textTransform: 'uppercase',
  },
  tableLabelText: { fontSize: 8.5, fontWeight: 700, color: c.olive },
  tableCellText: { fontSize: 8.5 },

  // ── What matters most ──
  priorityLine: { fontSize: 9.5, marginBottom: 5 },
  priorityNumber: { fontWeight: 700, color: c.rust },
  priorityText: { fontWeight: 700 },
  priorityBy: { fontSize: 8, color: c.muted },

  // ── Grey boxes (About me, the plan) ──
  box: { backgroundColor: c.stripe, paddingVertical: 9, paddingHorizontal: 10 },
  boxWithBar: { borderLeftWidth: 4, borderLeftColor: c.olive },
  boxLabel: {
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.3,
    color: c.olive,
    textTransform: 'uppercase',
    marginBottom: 5,
  },

  // ── Support cards ──
  card: { flexDirection: 'row', marginTop: 10 },
  cardBar: { width: 4 },
  cardBody: { flex: 1, paddingVertical: 9, paddingHorizontal: 11 },
  cardTitle: { fontSize: 9.5, fontWeight: 700, marginBottom: 3 },
  cardText: { fontSize: 8.8, lineHeight: 1.5 },

  // ── Goals ──
  goal: { flexDirection: 'row', marginBottom: 12 },
  goalNumberBlock: { width: 42, backgroundColor: c.olive, paddingTop: 9, paddingLeft: 7 },
  goalNumberText: { fontSize: 10, fontWeight: 700, color: c.white },
  goalBody: {
    flex: 1,
    backgroundColor: c.stripe,
    paddingVertical: 9,
    paddingHorizontal: 11,
  },
  goalTitle: { fontSize: 9.5, fontWeight: 700, marginBottom: 4 },

  closingNote: {
    marginTop: 10,
    fontSize: 8,
    fontStyle: 'italic',
    lineHeight: 1.5,
    color: c.muted,
  },
})
