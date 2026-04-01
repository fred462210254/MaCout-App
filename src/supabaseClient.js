import { createClient } from '@supabase/supabase-js'

// Configuration MaCout Réelle
const supabaseUrl = 'https://rcqncwndflphuuukxskh.supabase.co'
const supabaseAnonKey = 'sb_publishable_15zIdwCKZW8W3CZrB_EU_w_L7Twa4xy'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
