import { supabase, isSupabaseConfigured } from './supabase.js'

export { isSupabaseConfigured }

// Envoie une réponse RSVP dans Supabase.
// `payload` doit déjà être validé côté client (Zod).
export async function submitRsvp(payload) {
  if (!supabase) {
    throw new Error(
      "Le formulaire n'est pas encore relié à la base de données. (Configuration Supabase manquante)",
    )
  }

  const row = {
    full_name: payload.fullName.trim(),
    contact: payload.contact.trim(),
    attendance: payload.attendance,
    events: payload.events ?? [],
    guests: (payload.companions ?? [])
      .filter((c) => c.name && c.name.trim())
      .map((c) => ({ name: c.name.trim() })),
    menu_notes: payload.menuNotes?.trim() || null,
    allergies: payload.allergies?.trim() || null,
    message: payload.message?.trim() || null,
  }

  const { error } = await supabase.from('rsvps').insert(row)
  if (error) {
    // Messages plus lisibles pour les cas connus (trigger serveur).
    if (error.message?.includes('closes')) {
      throw new Error('Les confirmations sont closes.')
    }
    if (error.message?.includes('Trop de tentatives')) {
      throw new Error('Trop de tentatives. Merci de réessayer dans quelques minutes.')
    }
    throw new Error("Impossible d'envoyer votre réponse. Merci de réessayer.")
  }
}
