import { supabase, isSupabaseConfigured } from './supabase.js'
export { isSupabaseConfigured }

// ---- Auth ----
export async function signIn(email, password) {
  if (!supabase) throw new Error('Supabase non configuré.')
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error('Identifiants incorrects ou compte inexistant.')
  return data
}

export async function signOut() {
  if (!supabase) return
  await supabase.auth.signOut()
}

export async function getSession() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session ?? null
}

export function onAuthChange(callback) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}

// ---- Guests ----
export async function listGuests() {
  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .order('last_name', { ascending: true })
  if (error) throw new Error(error.message)
  return data || []
}

export async function upsertGuest(guest) {
  const payload = {
    first_name: guest.first_name.trim(),
    last_name: guest.last_name.trim(),
    household: guest.household?.trim() || null,
    seats: Number(guest.seats) || 1,
  }
  if (guest.id) payload.id = guest.id
  const { error } = await supabase.from('guests').upsert(payload)
  if (error) throw new Error(error.message)
}

export async function deleteGuest(id) {
  const { error } = await supabase.from('guests').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

function parseCsvLine(line) {
  // Parse CSV simple (séparateur virgule ou point-virgule, guillemets doubles).
  const sep = line.includes(';') ? ';' : ','
  const out = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i++
      } else inQuotes = !inQuotes
    } else if (ch === sep && !inQuotes) {
      out.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur.trim())
  return out
}

export function parseGuestsCsv(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim())
  if (lines.length === 0) return []
  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase())
  const hasHeader = header.includes('nom') || header.includes('last_name') || header.includes('prenom')
  const start = hasHeader ? 1 : 0

  const idx = (names) => header.findIndex((h) => names.includes(h))
  const iLast = hasHeader ? idx(['nom', 'last_name', 'lastname']) : 0
  const iFirst = hasHeader ? idx(['prenom', 'prénom', 'first_name', 'firstname']) : 1
  const iHouse = hasHeader ? idx(['foyer', 'household', 'famille']) : 2
  const iSeats = hasHeader ? idx(['places', 'seats', 'nombre de places']) : 3

  const rows = []
  for (let i = start; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i])
    const last_name = (cols[iLast] || '').trim()
    const first_name = (cols[iFirst] || '').trim()
    if (!last_name && !first_name) continue
    rows.push({
      last_name: last_name || first_name,
      first_name: first_name || '-',
      household: (cols[iHouse] || '').trim() || null,
      seats: Math.max(1, Number(cols[iSeats]) || 1),
    })
  }
  return rows
}

export async function importGuests(rows) {
  if (!rows.length) return 0
  const { error } = await supabase.from('guests').insert(rows)
  if (error) throw new Error(error.message)
  return rows.length
}

// ---- RSVPs ----
export async function listRsvps() {
  const { data, error } = await supabase
    .from('rsvps')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data || []
}

// ---- Settings ----
export async function getSettings() {
  const { data, error } = await supabase.from('settings').select('key,value')
  if (error) throw new Error(error.message)
  const map = {}
  for (const row of data || []) map[row.key] = row.value
  return map
}

export async function saveSetting(key, value) {
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
}
