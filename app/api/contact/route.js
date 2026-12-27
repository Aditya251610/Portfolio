import { createHmac } from 'node:crypto'
import { guard, json, readJson, sameOrigin, supabase } from '@/lib/server'

const REASONS = {
  bad_email: [400, 'Check the email address, or the snail can\u2019t call back.'],
  bad_subject: [400, 'It needs a subject under 200 characters.'],
  bad_message: [400, 'It needs a message under 5,000 characters.'],
  too_many: [429, 'The snail is worn out. Try again in an hour, or use the Gmail link below.'],
}

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403)
  const b = await readJson(request, 20_000)
  if (!b) return json({ error: 'The message did not arrive. Try again.' }, 400)
  if (b.website) return json({ ok: true }) // a field people never see, so only bots fill it in
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  // Only for the hourly limit. Keyed, so the address can't be worked out from the stored value by trying them all
  const hash = ip ? createHmac('sha256', process.env.SUPABASE_PUBLISHABLE_KEY).update(`${new Date().toISOString().slice(0, 10)}|${ip}`).digest('hex') : ''
  const r = await supabase('/rest/v1/rpc/send_message', { method: 'POST', body: { p_email: String(b.email || ''), p_subject: String(b.subject || ''), p_body: String(b.message || ''), p_ip_hash: hash } })
  if (r.ok) return json({ ok: true, mail: process.env.WEB3FORMS_KEY || undefined }) // this key is public by design
  const [status, error] = REASONS[r.data?.message] || [502, 'The line dropped. Try again, or use the Gmail link below.']
  return json({ error }, status)
})
