import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xvdvnsjmrhepcxrztnpz.supabase.co'
const supabaseAnonKey = 'sb_publishable_1o1hxhbmEG-q64ALo4iCjA_MenlJYyK'

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)