import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL!
const anon = process.env.SUPABASE_ANON_KEY!
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!

/** Browser / public client — respects RLS */
export const supabase = createClient(url, anon)

/** Server-only service client — bypasses RLS, use only in trusted server code */
export const supabaseAdmin = createClient(url, service, {
  auth: { persistSession: false },
})
