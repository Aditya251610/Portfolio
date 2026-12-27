import { randomUUID } from 'node:crypto'
import { guard, json, owner, sameOrigin, supabase } from '@/lib/server'

const TYPES = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403)
  const s = await owner(request)
  if (!s) return json({ error: 'You are signed out. Sign in again.' }, 401)
  const type = request.headers.get('content-type') || '', ext = TYPES[type]
  if (!ext) return json({ error: 'Use a PNG, JPG or WebP picture.' }, 415)
  const body = await request.arrayBuffer()
  if (!body.byteLength || body.byteLength > 4_000_000) return json({ error: 'That picture is too large.' }, 413)
  const name = `${randomUUID()}.${ext}`
  const r = await supabase(`/storage/v1/object/media/${name}`, { method: 'POST', token: s.token, body, headers: { 'content-type': type, 'cache-control': 'max-age=31536000' } })
  if (!r.ok) return json({ error: 'The picture was not uploaded. Try again.' }, 502)
  return json({ url: `${process.env.SUPABASE_URL}/storage/v1/object/public/media/${name}` }, 200, { 'set-cookie': s.cookies })
})
