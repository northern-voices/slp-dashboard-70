// User IDs, not emails, because this list ships in the JavaScript the browser downloads.
const COMPASS_ALLOWED_USER_IDS = [
  'ec8a31f7-be34-4f87-abad-98a5a0eef3cf', // Mikyle Reyes
  'b0884678-0e5b-401e-ab18-7c46e4f2bcec', // Lisa Brillinger
]

export const canAccessCompass = (userId: string | null | undefined): boolean => {
  if (!userId) {
    return false
  }

  return COMPASS_ALLOWED_USER_IDS.includes(userId)
}
