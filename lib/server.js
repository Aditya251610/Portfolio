import 'server-only'

// Shared by the route handlers in app/api
const URL_ = () => process.env.SUPABASE_URL
const KEY = () => process.env.SUPABASE_PUBLISHABLE_KEY

export function json(data, status = 200, headers = {}) {
  const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  for (const [k, v] of Object.entries(headers)) for (const one of [].concat(v)) h.append(k, one)
  if ('cache-control' in headers) h.set('cache-control', headers['cache-control'])
  return new Response(JSON.stringify(data), { status, headers: h })
}

// One call to Supabase. With a token it runs as that user, so the database rules decide what is allowed.
export async function supabase(path, { method = 'GET', token, body, headers = {} } = {}) {
  const raw = body instanceof ArrayBuffer
  const res = await fetch(URL_() + path, {
    method,
    headers: {
      apikey: KEY(),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined && !raw ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = { message: text.slice(0, 200) } }
  return { ok: res.ok, status: res.status, data }
}

const cookie = (name, value, age) => `${name}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`
export const sessionCookies = (s) => [cookie('cap_at', s.access_token, s.expires_in || 3600), cookie('cap_rt', s.refresh_token, 60 * 60 * 24 * 30)]
export const clearCookies = () => [cookie('cap_at', '', 0), cookie('cap_rt', '', 0)]

function readCookies(request) {
  const out = {}
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim()
  }
  return out
}

// Cookies of a session renewed during a request. The old renewal token no longer works after that, so guard()
// sends these with whatever answer goes out, errors included. Losing them would sign the owner out.
const renewed = new WeakMap()

// The signed-in session, renewed when the short-lived token has run out.
export async function session(request) {
  const c = readCookies(request)
  if (c.cap_at) return { token: c.cap_at }
  if (!c.cap_rt) return null
  const r = await supabase('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: c.cap_rt } })
  if (!r.ok) return null
  renewed.set(request, sessionCookies(r.data))
  return { token: r.data.access_token }
}

// 'ready' for the owner, 'change' while the first password is still in use, null for anyone else.
export async function ownerState(token) {
  const r = await supabase('/rest/v1/rpc/owner_state', { method: 'POST', token, body: {} })
  return r.ok ? r.data : null
}

export async function owner(request) {
  const s = await session(request)
  return s && (await ownerState(s.token)) === 'ready' ? s : null
}

// Writes must come from this site.
export function sameOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  try { return new URL(origin).host === host } catch { return false }
}

export async function readJson(request, max = 200_000) {
  const text = await request.text()
  if (text.length > max) return null
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null } catch { return null }
}

// Turns an unexpected failure into a plain answer instead of a crash page, and keeps a renewed session.
export const guard = (fn) => async (request) => {
  let res
  try { res = await fn(request) } catch (e) {
    console.error(e)
    res = json({ error: 'The server could not finish that. Try again in a minute.' }, 502)
  }
  if (!res.headers.has('set-cookie')) for (const c of renewed.get(request) || []) res.headers.append('set-cookie', c)
  return res
}
