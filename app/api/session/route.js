import { clearCookies, guard, json, ownerState, readJson, sameOrigin, session, sessionCookies, supabase } from '@/lib/server'

export const GET = guard(async (request) => {
  const s = await session(request)
  const state = s && (await ownerState(s.token))
  return state ? json({ state }) : json({ state: 'out' })
})

// Sign in
export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403)
  const b = await readJson(request, 2000)
  if (!b?.email || !b?.password) return json({ error: 'Enter your email and password.' }, 400)
  const r = await supabase('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: String(b.email), password: String(b.password) } })
  if (r.status === 429) return json({ error: 'Too many tries. Wait a few minutes.' }, 429)
  if (r.status >= 500) return json({ error: 'Sign-in is not answering right now. Try again in a minute.' }, 502)
  const state = r.ok ? await ownerState(r.data.access_token) : null
  if (!state) return json({ error: 'That email and password don\u2019t match.' }, 401)
  return json({ state }, 200, { 'set-cookie': sessionCookies(r.data) })
})

// Change the password
export const PUT = guard(async (request) => {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403)
  const s = await session(request)
  if (!s || !(await ownerState(s.token))) return json({ error: 'Sign in again.' }, 401)
  const b = await readJson(request, 2000)
  const password = String(b?.password || '')
  if (password.length < 12) return json({ error: 'Use at least 12 characters.' }, 400)
  const r = await supabase('/auth/v1/user', { method: 'PUT', token: s.token, body: { password } })
  if (!r.ok) return json({ error: r.data?.msg || r.data?.message || 'The password was not changed.' }, 400)
  const done = await supabase('/rest/v1/rpc/password_changed', { method: 'POST', token: s.token, body: {} })
  if (!done.ok) return json({ error: 'The password changed. Sign in again with the new one.' }, 502)
  return json({ state: 'ready' })
})

// Sign out
export const DELETE = guard(async (request) => {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403)
  // This browser is signed out even when Supabase does not answer
  try {
    const s = await session(request)
    if (s) await supabase('/auth/v1/logout?scope=local', { method: 'POST', token: s.token })
  } catch (e) { console.error(e) }
  return json({ state: 'out' }, 200, { 'set-cookie': clearCookies() })
})
