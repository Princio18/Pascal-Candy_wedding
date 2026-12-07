// Edge Function: génère un ZIP d'un album (ou sélection) et le renvoie.
// Simple et fiable pour ~quelques centaines de photos max.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import JSZip from 'https://esm.sh/jszip@3.10.1'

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
    const parts = decoded.split(':')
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

    const { albumId, photoIds } = await req.json().catch(() => ({}))

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    let query = supabase.from('photos').select('id,storage_path,album_id').eq('hidden', false)
    if (albumId) query = query.eq('album_id', albumId)
    if (Array.isArray(photoIds) && photoIds.length > 0) query = query.in('id', photoIds)
    const { data: photos, error } = await query
    if (error) return json({ error: 'Impossible de lire les photos.' }, 500)
    if (!photos || photos.length === 0) return json({ error: 'Aucune photo à télécharger.' }, 404)

    const zip = new JSZip()
    for (const p of photos) {
      const { data, error: dlErr } = await supabase.storage.from('gallery').download(p.storage_path)
      if (dlErr || !data) continue
      const name = (p.storage_path.split('/').pop() || `photo-${p.id}.jpg`).replace(/[^\w.-]+/g, '_')
      const buf = await data.arrayBuffer()
      zip.file(name, buf)
    }

    const content = await zip.generateAsync({ type: 'uint8array' })
    // Stat téléchargement (best-effort)
    await supabase.rpc('increment_gallery_stat', { stat_key: 'downloads' })

    const filename = albumId ? `album-${albumId}.zip` : 'photos-selection.zip'
    return new Response(content, {
      status: 200,
      headers: {
        ...cors,
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch {
    return json({ error: 'Erreur serveur.' }, 500)
  }
})
