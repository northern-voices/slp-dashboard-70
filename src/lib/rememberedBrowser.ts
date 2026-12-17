import { supabase } from '@/lib/supabase'

// Must not start with "email_mfa_": logout in AuthContext deletes those keys
const TOKEN_KEY_PREFIX = 'remembered_browser_'

function getTokenKey(userId: string): string {
  return `${TOKEN_KEY_PREFIX}${userId}`
}

export async function rememberThisBrowser(userId: string): Promise<void> {
  try {
    localStorage.removeItem(getTokenKey(userId))

    const { data: token, error } = await supabase.rpc('remember_this_browser')
    if (error) throw error

    localStorage.setItem(getTokenKey(userId), token)
  } catch (error) {
    console.error('[rememberedBrowser] Could not remember this browser:', error)
  }
}

export type BrowserStatus = 'remembered' | 'expired' | 'unknown'

export async function getBrowserStatus(userId: string): Promise<BrowserStatus> {
  const token = localStorage.getItem(getTokenKey(userId))

  if (!token) return 'unknown'

  const { data: isRemembered, error } = await supabase.rpc('is_browser_remembered', {
    browser_token: token,
  })

  if (error) {
    console.error('[rememberedBrowser] Could not check this browser:', error)
    return 'unknown'
  }

  return isRemembered ? 'remembered' : 'expired'
}
