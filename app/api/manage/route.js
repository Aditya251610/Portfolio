import { revalidatePath } from 'next/cache'
import { guard, json, owner, readJson, sameOrigin, supabase } from '@/lib/server'

const text = (v, max) => String(v ?? '').trim().slice(0, max)
const lines = (v, count, max) => (Array.isArray(v) ? v : []).map((x) => String(x).slice(0, max)).filter((x) => x.trim()).slice(0, count)
const link = (v) => { const s = text(v, 500); return s ? s : null }

// One malformed chart would take down every page that shows it, so only complete ones are kept
const list = (v, count) => (Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object').slice(0, count)
const bar = (b) => ({ label: text(b.label, 12), value: text(b.value, 16), width: Math.min(100, Math.max(0, Number(b.width) || 0)), ...(b.hot ? { hot: true } : {}) })
const chart = (v) => list(v, 4).map((g) => ({ name: text(g.name, 20), bars: list(g.bars, 4).map(bar) })).filter((g) => g.bars.length)

function art(v) {
  if (!v || typeof v !== 'object') return null
  if (v.type === 'image' && /^(https:\/\/|\/art\/)/.test(v.src || '')) return { type: 'image', src: text(v.src, 500), alt: text(v.alt, 300), w: Number(v.w) || 1200, h: Number(v.h) || 465 }
  if (v.type === 'lines') { const l = lines(v.lines, 6, 60); return l.length ? { type: 'lines', lines: l } : null }
  if (v.type === 'bars') { const groups = chart(v.groups); return groups.length ? { type: 'bars', groups } : null }
  return null
}

const FIELDS = {
  projects: {
    slug: (v) => text(v, 80), title: (v) => text(v, 60), summary: (v) => text(v, 240), features: (v) => lines(v, 5, 160), stack: (v) => text(v, 160),
    repo_url: link, live_url: link, live_label: (v) => text(v, 24) || null, featured: Boolean, position: (v) => Math.trunc(Number(v)) || 0,
    bounty: (v) => text(v, 12), bounty_unit: (v) => text(v, 40), poster_line: (v) => text(v, 40), poster_note: (v) => text(v, 240), art, poster_lines: (v) => lines(v, 6, 40),
  },
  posts: {
    slug: (v) => text(v, 120), title: (v) => text(v, 160), topic: (v) => text(v, 40) || 'Notes', summary: (v) => text(v, 300), body: (v) => String(v ?? '').slice(0, 120_000),
    cover_url: link, cover_alt: (v) => text(v, 300), published: Boolean, published_at: (v) => (v && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null),
  },
}

function clean(table, body) {
  const out = {}
  for (const [k, f] of Object.entries(FIELDS[table])) if (k in body) out[k] = f(body[k])
  if (out.published && !out.published_at) out.published_at = new Date().toISOString() // the blog sorts and shows this
  return out
}

function explain(r) {
  if (r.status === 409 || r.data?.code === '23505') return 'Something with that name exists already. Change the title a little.'
  if (r.data?.code === '23514') return /url/.test(r.data.message || '') ? 'Links must start with https://' : 'Something is missing or too long. Check the title and summary.'
  return 'It was not saved. Try again.'
}

const run = (write) => guard(async (request) => {
  if (write && !sameOrigin(request)) return json({ error: 'Not allowed.' }, 403)
  const q = new URL(request.url).searchParams, table = q.get('table'), id = q.get('id')
  if (!Object.hasOwn(FIELDS, table || '')) return json({ error: 'Unknown table.' }, 400)
  const s = await owner(request)
  if (!s) return json({ error: 'You are signed out. Sign in again.' }, 401)
  const keep = { 'set-cookie': s.cookies }, m = request.method

  if (m === 'GET') {
    const order = table === 'projects' ? 'featured.desc,position.asc,created_at.asc' : 'created_at.desc'
    const r = await supabase(`/rest/v1/${table}?select=*&order=${order}`, { token: s.token })
    return r.ok ? json(r.data, 200, keep) : json({ error: 'Could not load your list.' }, 502, keep)
  }
  if (m !== 'POST' && !/^[0-9a-f-]{36}$/.test(id || '')) return json({ error: 'Which one?' }, 400)
  let body
  if (m !== 'DELETE') {
    const b = await readJson(request)
    if (!b) return json({ error: 'That did not arrive in one piece. Try again.' }, 400)
    body = clean(table, b)
  }
  const r = await supabase(`/rest/v1/${table}${m === 'POST' ? '' : `?id=eq.${id}`}`, { method: m, token: s.token, body, headers: { prefer: 'return=representation' } })
  if (!r.ok) return json({ error: explain(r) }, r.status === 409 ? 409 : 400, keep)
  if (!r.data?.length) return json({ error: 'That one no longer exists. Reload the page.' }, 404, keep)
  revalidatePath('/', 'layout') // rebuild the public pages on their next visit
  return json(r.data[0], 200, keep)
})

export const GET = run(false)
export const POST = run(true)
export const PATCH = run(true)
export const DELETE = run(true)
