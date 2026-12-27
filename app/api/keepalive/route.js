import { guard, json, supabase } from '@/lib/server'

// Vercel calls this once a day (vercel.json). Supabase pauses free databases that nobody uses for a week.
export const GET = guard(async () => {
  const r = await supabase('/rest/v1/projects?select=id&limit=1')
  return json({ ok: r.ok }, r.ok ? 200 : 502)
})
