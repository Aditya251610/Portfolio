'use client'

import { useEffect, useRef, useState } from 'react'
import { letter } from '@/lib/effects'

const EMPTY = { email: '', subject: '', message: '', website: '' }

function problem(f) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return ['email', 'Check the email address, or the snail can’t call back.']
  if (!f.subject.trim()) return ['subject', 'It needs a subject.']
  if (!f.message.trim()) return ['message', 'The message is empty. The snail refuses to guess.']
  return null
}

export default function Contact() {
  const [f, setF] = useState(EMPTY), [error, setError] = useState(null), [state, setState] = useState('writing')
  const canvas = useRef(), stop = useRef(() => {}), form = useRef()
  useEffect(() => () => stop.current(), [])
  const set = (k) => ({ name: k, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), 'aria-invalid': error?.[0] === k || undefined, 'aria-describedby': error?.[0] === k ? 'contact-error' : undefined })

  const send = async (e) => {
    e.preventDefault()
    if (state === 'sending') return
    const bad = problem(f)
    setError(bad)
    if (bad) { form.current.elements[bad[0]].focus(); return }
    setState('sending')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(f) })
      const out = await res.json().catch(() => ({}))
      if (!res.ok || !out.ok) throw new Error(out.error || '')
      // With a mail key set up, a copy also goes out by email. The message is saved either way.
      if (out.mail) fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ access_key: out.mail, email: f.email, subject: f.subject, message: f.message, from_name: 'Portfolio' }) }).catch(() => {})
      stop.current = letter(canvas.current)
      setF(EMPTY); setState('sent')
    } catch (err) {
      setError(['', err instanceof TypeError || !err.message ? 'The line dropped. Try again, or use the email address below.' : err.message])
      setState('writing')
    }
  }

  const sent = state === 'sent'
  return (
    <section className="wrap sec">
      <div className="contact">
        <canvas className="letter" ref={canvas} aria-hidden="true" />
        <div className="panel snail"><div className="in">
          <div className="lines" />
          <div className="talk"><h1>Call the snail</h1><p>Pirates make phone calls through snails. This one has my eyebrows and passes your message on to me.</p></div>
          <img draggable={false} src="/art/snail.webp" width="1000" height="930" alt="A snail phone from One Piece with thick eyebrows, a beard and a mole like Aditya’s, wearing a fur collar and carrying a rotary phone on its shell" />
        </div></div>
        <div className="panel formbox"><div className={`in${sent ? ' done' : ''}`}>
          {!sent ? <form ref={form} noValidate onSubmit={send}>
            <label className="field">Your email<input type="email" autoComplete="email" maxLength={200} {...set('email')} /></label>
            <label className="field">Subject<input type="text" maxLength={200} {...set('subject')} /></label>
            <label className="field">Message<textarea maxLength={5000} {...set('message')} /></label>
            <label className="trap" aria-hidden="true">Website<input type="text" tabIndex={-1} autoComplete="off" {...set('website')} /></label>
            <p className="err" role="alert" id="contact-error">{error?.[1]}</p>
            <div><button type="submit" className="btn solid" aria-disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button></div>
          </form> : <div className="sentmsg" role="status"><h2>Message sent</h2><p>The snail has passed it on and hung up. It never says goodbye.</p><button type="button" className="btn" onClick={() => setState('writing')}>Write another</button></div>}
        </div></div>
      </div>
      <div className="links" style={{ marginTop: 28 }}><a href="mailto:aditya.dev2516@gmail.com">aditya.dev2516@gmail.com</a><a href="https://github.com/Aditya251610" target="_blank" rel="noopener">GitHub</a><a href="https://www.linkedin.com/in/aditya-sharma-aa0638236" target="_blank" rel="noopener">LinkedIn</a><a href="https://x.com/devharsh25" target="_blank" rel="noopener">X</a><a href="https://www.instagram.com/aditya.sharma2516" target="_blank" rel="noopener">Instagram</a></div>
    </section>
  )
}
