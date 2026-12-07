// Edge Function: liste les albums/photos visibles et renvoie des URLs signées (bucket privé).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-gallery-token',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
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

async function verifyToken(token: string, secret: string) {
  try {
    const decoded = atob(token)
    const parts = decoded.split(':') // gallery, exp, sig
    if (parts.length !== 3) return false
    const [scope, expStr, sig] = parts
    if (scope !== 'gallery') return false
    const exp = Number(expStr)
    if (!exp || Date.now() > exp) return false
    const expected = await hmacHex(secret, `${scope}:${expStr}`)
    return expected === sig
  } catch {
    return false
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const token = req.headers.get('x-gallery-token') || ''
    const secret = Deno.env.get('GALLERY_TOKEN_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const ok = await verifyToken(token, secret)
    if (!ok) return json({ error: 'Accès non autorisé.' }, 401)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Refuse l'accès si la galerie est fermée (expiration 20 mois).
    const { data: settings } = await supabase.from('settings').select('key,value')
    const map: Record<string, unknown> = {}
    for (const row of settings || []) map[row.key] = row.value
    const eventDateStr = typeof map.event_date === 'string' ? map.event_date : '2027-08-14'
    const closeDate = new Date(eventDateStr)
    closeDate.setMonth(closeDate.getMonth() + 20)
    if (new Date() > closeDate) return json({ error: 'La galerie est fermée.' }, 403)

    const { data: albums } = await supabase.from('albums').select('*').order('sort_order', { ascending: true })
    const { data: photos } = await supabase
      .from('photos')
      .select('*')
      .eq('hidden', false)
      .order('sort_order', { ascending: true })

    // URLs signées 1h
    const signed = await Promise.all(
      (photos || []).map(async (p: any) => {
        const full = await supabase.storage.from('gallery').createSignedUrl(p.storage_path, 3600)
        const thumb = p.thumb_path
          ? await supabase.storage.from('gallery').createSignedUrl(p.thumb_path, 3600)
          : null
        return {
          id: p.id,
          album_id: p.album_id,
          thumbUrl: thumb?.data?.signedUrl || full.data?.signedUrl || null,
          fullUrl: full.data?.signedUrl || null,
          storage_path: p.storage_path,
        }
      }),
    )

    return json({ albums: albums || [], photos: signed })
  } catch {
    return json({ error: 'Erreur serveur.' }, 500)
  }
})
