import { supabase } from '@/lib/supabase'

// Must not start with "email_mfa_": logout in AuthContext deletes those keys
const TOKEN_KEY_PREFIX = 'remembered_browser_'
