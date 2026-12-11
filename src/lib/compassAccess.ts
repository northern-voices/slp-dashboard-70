// User IDs, not emails, because this list ships in the JavaScript the browser downloads.
const COMPASS_ALLOWED_USER_IDS = [
  'ec8a31f7-be34-4f87-abad-98a5a0eef3cf', // Mikyle Reyes
  'b0884678-0e5b-401e-ab18-7c46e4f2bcec', // Lisa Brillinger
  'edb20871-7cc2-429b-95c2-62a8912a8339', // Jan Kulpa
  '152a7672-1947-42c7-a6fe-60c9b8e8fb7a', // Danielle Ewanus
  '989153b1-bf9e-4c0b-aea2-257d27c037a1', // Cheryl Mullner
  '655d2aaf-b75b-41bd-8611-b705638244ef', // Jamie Perkins
]

export const canAccessCompass = (userId: string | null | undefined): boolean => {
  if (!userId) {
    return false
  }

  return COMPASS_ALLOWED_USER_IDS.includes(userId)
}
