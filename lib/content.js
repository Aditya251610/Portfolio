import 'server-only'
import { cache } from 'react'

// What visitors see. Pages keep their last good copy if the database is away, and saving on /captain refreshes them.
const read = cache(async (path) => {
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`)
  return res.json()
})

export async function getProjects() {
  const rows = await read('projects?select=*&order=featured.desc,position.asc,created_at.asc')
  return { wanted: rows.filter((p) => p.featured), small: rows.filter((p) => !p.featured) }
}

export const getPosts = () => read('posts?select=slug,title,topic,summary,body,cover_url,cover_alt,published_at,updated_at&published=is.true&order=published_at.desc&limit=200')
