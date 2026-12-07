// Edge Function: vérifie le code galerie (haché en base) + rate limit 5/10min/IP.
// Retourne un token HMAC signé (sans état) valable 2h.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

async function sha256Hex(text: string) {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { code } = await req.json()
    if (!code || typeof code !== 'string') return json({ error: 'Code requis.' }, 400)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown'

    // Rate limit: 5 tentatives / 10 minutes / IP
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    const { count } = await supabase
      .from('gallery_access_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('ip', ip)
      .gte('attempted_at', since)

    if ((count ?? 0) >= 5) {
      return json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' }, 429)
    }

    // Enregistre la tentative
    await supabase.from('gallery_access_attempts').insert({ ip })

    // Vérifie l'ouverture + le code
    const { data: settings } = await supabase.from('settings').select('key,value')
    const map: Record<string, unknown> = {}
    for (const row of settings || []) map[row.key] = row.value

    // Fermeture automatique 20 mois après la date de l'événement.
    const eventDateStr = typeof map.event_date === 'string' ? map.event_date : '2027-08-14'
    const eventDate = new Date(eventDateStr)
    const closeDate = new Date(eventDate)
    closeDate.setMonth(closeDate.getMonth() + 20)
    if (new Date() > closeDate) {
      return json({ error: 'La galerie est fermée.' }, 403)
    }

    const open = map.gallery_open === true || map.gallery_open === 'true'
    const openAt = typeof map.gallery_open_at === 'string' ? map.gallery_open_at : null
    const nowIso = new Date().toISOString()
    const openedByDate = openAt ? nowIso >= openAt : false
    if (!open && !openedByDate) {
      return json({ error: "La galerie n'est pas encore disponible." }, 403)
    }

    const storedHash = typeof map.gallery_code_hash === 'string' ? map.gallery_code_hash : null
    if (!storedHash) {
      return json({ error: "Le code galerie n'est pas encore configuré." }, 403)
    }

    const candidate = await sha256Hex(code.trim())
    if (candidate !== storedHash) {
      return json({ error: 'Code incorrect.' }, 401)
    }

    const secret = Deno.env.get('GALLERY_TOKEN_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const exp = Date.now() + 2 * 60 * 60 * 1000 // 2h
    const payload = `gallery:${exp}`
    const sig = await hmacHex(secret, payload)
    const token = btoa(`${payload}:${sig}`)

    // Stat visite (best-effort)
    await supabase.rpc('increment_gallery_stat', { stat_key: 'visits' })

    return json({ token, expiresAt: exp })
  } catch {
    return json({ error: 'Erreur serveur.' }, 500)
  }
})
