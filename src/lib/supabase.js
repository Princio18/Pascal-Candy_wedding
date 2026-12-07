import { createClient } from '@supabase/supabase-js'

// Les variables viennent de .env.local (jamais commité). Voir .env.example.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// On ne crée le client que si les deux variables sont renseignées.
// Tant que Supabase n'est pas configuré, `supabase` vaut null et les appels
// qui en dépendent doivent afficher un message clair plutôt que planter.
export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

export const isSupabaseConfigured = Boolean(supabase)
