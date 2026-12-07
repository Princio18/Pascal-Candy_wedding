import { supabase, isSupabaseConfigured } from './supabase.js'
export { isSupabaseConfigured }

const TOKEN_KEY = 'gallery_token'
const TOKEN_EXP_KEY = 'gallery_token_exp'

export function getGalleryToken() {
  const token = localStorage.getItem(TOKEN_KEY)
  const exp = Number(localStorage.getItem(TOKEN_EXP_KEY) || 0)
  if (!token || !exp || Date.now() > exp) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_EXP_KEY)
    return null
  }
  return token
}

export function setGalleryToken(token, expiresAt) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(TOKEN_EXP_KEY, String(expiresAt))
}

export function clearGalleryToken() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_EXP_KEY)
}

function functionsUrl() {
  const base = import.meta.env.VITE_SUPABASE_URL
  return base ? `${base}/functions/v1` : ''
}

async function fnFetch(path, { method = 'POST', body, token } = {}) {
  const url = `${functionsUrl()}/${path}`
  const headers = { 'Content-Type': 'application/json' }
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (anon) headers.apikey = anon
  if (token) headers['x-gallery-token'] = token
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Erreur serveur.')
  return data
}

export async function verifyGalleryCode(code) {
  if (!isSupabaseConfigured) throw new Error('Supabase non configuré.')
  const data = await fnFetch('verify-gallery-code', { body: { code } })
  setGalleryToken(data.token, data.expiresAt)
  return data
}

export async function fetchGalleryMedia() {
  const token = getGalleryToken()
  if (!token) throw new Error('Session galerie expirée. Merci de ressaisir le code.')
  return fnFetch('gallery-media', { method: 'POST', token })
}

export async function downloadGalleryZip({ albumId, photoIds } = {}) {
  const token = getGalleryToken()
  if (!token) throw new Error('Session galerie expirée. Merci de ressaisir le code.')
  const url = `${functionsUrl()}/gallery-zip`
  const headers = { 'Content-Type': 'application/json' }
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (anon) headers.apikey = anon
  headers['x-gallery-token'] = token
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ albumId, photoIds }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Téléchargement impossible.')
  }
  const blob = await res.blob()
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = albumId ? `album-${albumId}.zip` : 'photos.zip'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(href)
}

// ---- Admin (auth requise via RLS) ----
export async function listAlbums() {
  const { data, error } = await supabase.from('albums').select('*').order('sort_order', { ascending: true })
  if (error) throw new Error(error.message)
  return data || []
}

export async function createAlbum(title) {
  const { error } = await supabase.from('albums').insert({ title, sort_order: Date.now() })
  if (error) throw new Error(error.message)
}

export async function renameAlbum(id, title) {
  const { error } = await supabase.from('albums').update({ title }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteAlbum(id) {
  const { error } = await supabase.from('albums').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function listAllPhotos() {
  const { data, error } = await supabase
    .from('photos')
    .select('*, albums(title)')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data || []
}

export async function togglePhotoHidden(id, hidden) {
  const { error } = await supabase.from('photos').update({ hidden }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deletePhoto(photo) {
  if (photo.storage_path) await supabase.storage.from('gallery').remove([photo.storage_path])
  if (photo.thumb_path) await supabase.storage.from('gallery').remove([photo.thumb_path])
  const { error } = await supabase.from('photos').delete().eq('id', photo.id)
  if (error) throw new Error(error.message)
}

// Upload une image + génère une miniature WebP (navigateur), puis insère la ligne.
export async function uploadPhoto({ file, albumId, onProgress }) {
  const id = crypto.randomUUID()
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const base = `${albumId || 'sans-album'}/${id}`
  const storage_path = `${base}.${ext}`
  const thumb_path = `${base}.thumb.webp`

  onProgress?.('upload')
  const { error: upErr } = await supabase.storage.from('gallery').upload(storage_path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (upErr) throw new Error(upErr.message)

  onProgress?.('thumb')
  const thumbBlob = await makeThumbnail(file, 800)
  const { error: thErr } = await supabase.storage.from('gallery').upload(thumb_path, thumbBlob, {
    contentType: 'image/webp',
    upsert: false,
  })
  if (thErr) console.warn('thumb upload error', thErr.message)

  onProgress?.('db')
  const { error: insErr } = await supabase.from('photos').insert({
    album_id: albumId || null,
    storage_path,
    thumb_path: thErr ? null : thumb_path,
    sort_order: Date.now(),
    hidden: false,
  })
  if (insErr) throw new Error(insErr.message)
}

async function makeThumbnail(file, maxSize) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82))
  return blob || file
}

export async function getGalleryStats() {
  const { data, error } = await supabase.from('gallery_stats').select('key,value')
  if (error) return { visits: 0, downloads: 0 }
  const map = {}
  for (const r of data || []) map[r.key] = r.value
  return { visits: map.visits || 0, downloads: map.downloads || 0 }
}
