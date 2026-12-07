import { supabase, isSupabaseConfigured } from './supabase.js'

export { isSupabaseConfigured }

// Recherche d'invités côté serveur (fonction SQL `search_guests`).
// Ne renvoie que 5 résultats max (id, nom, prénom, foyer, places) — jamais la liste complète.
export async function searchGuests(query) {
  if (!supabase) return []
  const q = query.trim()
  if (q.length < 2) return []

  const { data, error } = await supabase.rpc('search_guests', { query: q })
  if (error) {
    // En cas d'erreur on ne retombe pas sur un select large : on renvoie vide.
    console.warn('search_guests RPC error:', error.message)
    return []
  }
  return (data || []).slice(0, 5)
}

export async function incrementInvitationDownload(guestId) {
  if (!supabase || !guestId) return
  const { error } = await supabase.rpc('increment_invitation_download', {
    guest_uuid: guestId,
  })
  if (error) {
    // Non bloquant : le téléchargement ne doit pas échouer à cause du compteur.
    console.warn('increment_invitation_download error:', error.message)
  }
}

// Nom affiché sur l'invitation (foyer si présent, sinon prénom + nom).
export function displayGuestName(guest) {
  if (!guest) return ''
  if (guest.household && guest.household.trim()) return guest.household.trim()
  return `${guest.first_name || ''} ${guest.last_name || ''}`.trim()
}
