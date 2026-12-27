'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Body } from '@/lib/post'
import { slugify } from '@/lib/text'
import Poster from './Poster'

async function call(path, method = 'GET', body) {
  let res
  try {
    res = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  } catch { throw new Error('No connection. Nothing was saved.') }
  const out = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(out.error || 'That did not work. Try again.'), { status: res.status })
  return out
}

// Shrinks a picture in the browser, then uploads it
async function upload(file) {
  let bmp
  try { bmp = await createImageBitmap(file) } catch { throw new Error('That file is not a picture I can read. Use PNG, JPG or WebP.') }
  const k = Math.min(1, 1600 / bmp.width), c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.86))
  const res = await fetch('/api/upload', { method: 'POST', headers: { 'content-type': blob.type }, body: blob })
  const out = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(out.error || 'The picture was not uploaded.'), { status: res.status })
  return { src: out.url, w: c.width, h: c.height }
}

const rows = (s) => s.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim())
const Field = ({ label, tip, children }) => <label className="field"><span>{label}{tip && <> <span className="tip">{tip}</span></>}</span>{children}</label>

function Picture({ label, tip, value, onChange, onError }) {
  const [busy, setBusy] = useState(false)
  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true); onError('')
    try { onChange({ ...(await upload(file)), alt: value?.alt || '' }) } catch (err) { onError(err.message, err.status) }
    setBusy(false)
  }
  return (
    <>
      <Field label={label} tip={busy ? 'Uploading…' : tip}><input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} disabled={busy} /></Field>
      {value && <div className="pic-row"><img src={value.src} alt="" /><button type="button" className="btn" onClick={() => onChange(null)}>Take the picture out</button></div>}
      {value && <Field label="What does the picture show?" tip="Read aloud to people who can’t see it."><input type="text" maxLength={300} value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} /></Field>}
    </>
  )
}

function Mine({ title, list, name, note, onEdit, onRemove }) {
  const [sure, setSure] = useState(null)
  if (!list) return null
  return (
    <section className="mine"><h2>{title}</h2>
      {list.length === 0 ? <p>Nothing here yet.</p> : <ul>{list.map((x) => <li key={x.id}>
        <span><b>{x.title}</b> <span className="tip">{note(x)}</span></span>
        {sure === x.id
          ? <span className="row"><button type="button" className="btn solid" onClick={() => { setSure(null); onRemove(x) }}>Yes, delete {name}</button><button type="button" className="btn" autoFocus onClick={() => setSure(null)}>Keep it</button></span>
          : <span className="row"><button type="button" className="btn" onClick={() => onEdit(x)} aria-label={`Edit ${x.title}`}>Edit</button><button type="button" className="btn" onClick={() => setSure(x.id)} aria-label={`Delete ${x.title}`}>Delete</button></span>}
      </li>)}</ul>}
    </section>
  )
}

// The list, the save and the delete that both forms share
function useDesk(table, onSignedOut) {
  const [list, setList] = useState(null), [error, setError] = useState(''), [said, setSaid] = useState(''), [busy, setBusy] = useState(false)
  const fail = useCallback((message, status) => { if (status === 401) onSignedOut(); setSaid(''); setError(message) }, [onSignedOut])
  const refresh = useCallback(() => call(`/api/manage?table=${table}`).then(setList, (e) => fail(e.message, e.status)), [table, fail])
  useEffect(() => { refresh() }, [refresh])
  const run = async (work, message) => {
    if (busy) return false
    setBusy(true); setError(''); setSaid('')
    let ok = true
    try { await work(); setSaid(message); await refresh() } catch (e) { fail(e.message, e.status); ok = false }
    setBusy(false)
    return ok
  }
  return {
    list, error, said, busy, fail, setSaid,
    save: (id, row, message) => run(() => call(`/api/manage?table=${table}${id ? `&id=${id}` : ''}`, id ? 'PATCH' : 'POST', row), message),
    remove: (x) => run(() => call(`/api/manage?table=${table}&id=${x.id}`, 'DELETE'), `${x.title} is deleted.`),
  }
}

const Result = ({ desk, children }) => <><p className="err" role="alert">{desk.error}</p>{desk.said && <p className="said" role="status">{desk.said} {children}</p>}</>

const NEW_PROJECT = { id: null, slug: '', title: '', summary: '', featured: true, features: '', stack: '', repo_url: '', live_url: '', live_label: '', bounty: '', bounty_unit: '', poster_line: '', poster_note: '', picture: null, text: '', bars: null, poster_lines: [] }

function ProjectForm({ onSignedOut }) {
  const desk = useDesk('projects', onSignedOut), [f, setF] = useState(NEW_PROJECT), top = useRef()
  const set = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  const art = f.picture ? { type: 'image', ...f.picture } : rows(f.text).length ? { type: 'lines', lines: rows(f.text) } : f.bars

  const edit = (p) => {
    setF({ ...NEW_PROJECT, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v ?? ''])), features: (p.features || []).join('\n'), picture: p.art?.type === 'image' ? p.art : null, text: p.art?.type === 'lines' ? p.art.lines.join('\n') : '', bars: p.art?.type === 'bars' ? p.art : null, poster_lines: p.poster_lines || [] })
    desk.setSaid(''); top.current.scrollIntoView()
  }

  const save = async (e) => {
    e.preventDefault()
    if (!f.title.trim() || !f.summary.trim()) { desk.fail('A project needs a name and one line about it.'); return }
    const bad = [f.repo_url, f.live_url].find((u) => u.trim() && !/^https:\/\/\S+\.\S+$/.test(u.trim()))
    if (bad) { desk.fail('Links must start with https://'); return }
    const old = desk.list?.find((p) => p.id === f.id), group = (desk.list || []).filter((p) => p.featured === f.featured)
    const row = {
      title: f.title, summary: f.summary, featured: f.featured, features: rows(f.features), stack: f.stack, repo_url: f.repo_url, live_url: f.live_url, live_label: f.live_label,
      bounty: f.bounty, bounty_unit: f.bounty_unit, poster_line: f.poster_line, poster_note: f.poster_note, art,
      // text written for the small poster only stays while the art it belongs to does
      poster_lines: old && JSON.stringify(old.art) === JSON.stringify(art) ? f.poster_lines : [],
    }
    if (!old) row.slug = slugify(f.title) || `project-${Date.now()}`
    if (!old || old.featured !== f.featured) row.position = Math.max(0, ...group.map((p) => p.position)) + 10
    if (await desk.save(f.id, row, old ? `${f.title} is updated.` : `${f.title} is on the site.`)) { setF(NEW_PROJECT); top.current.scrollIntoView() }
  }
  const remove = async (p) => { if ((await desk.remove(p)) && p.id === f.id) setF(NEW_PROJECT) }

  return (
    <div ref={top} style={{ scrollMarginTop: 90 }}>
      <form noValidate onSubmit={save}>
        <h2>{f.id ? `Edit ${f.title || 'project'}` : 'New project'}</h2>
        <Result desk={desk}>{!f.id && <a href="/projects" target="_blank">See the page</a>}</Result>
        <div className={`withposter${f.featured ? '' : ' plain'}`}>
          <div style={{ display: 'grid', gap: 18 }}>
            <Field label="Where does it go?"><select value={f.featured ? 'big' : 'small'} onChange={(e) => setF({ ...f, featured: e.target.value === 'big' })}><option value="big">Most wanted, with a poster</option><option value="small">Small bounties, one line</option></select></Field>
            <Field label="Name"><input type="text" maxLength={60} {...set('title')} /></Field>
            <Field label="One line about it"><input type="text" maxLength={240} {...set('summary')} /></Field>
            <div className="two"><Field label="Link to the code"><input type="url" placeholder="https://" {...set('repo_url')} /></Field><Field label="Link to the live site"><input type="url" placeholder="https://" {...set('live_url')} /></Field></div>
            {f.featured && <>
              <Field label="What it does" tip="One point per line. Three is about right."><textarea className="few" {...set('features')} /></Field>
              <Field label="Built with" tip="Separate with commas."><input type="text" maxLength={160} {...set('stack')} /></Field>
              <div className="two"><Field label="Bounty" tip="A number, like 740+"><input type="text" maxLength={12} {...set('bounty')} /></Field><Field label="Bounty of what?" tip="Like: tests"><input type="text" maxLength={40} {...set('bounty_unit')} /></Field></div>
              <Field label="Poster line" tip="Dead or alive, if left empty."><input type="text" maxLength={40} {...set('poster_line')} /></Field>
              <Picture label="Screenshot" tip="Wide ones fit best. Tall ones show the top part." value={f.picture} onChange={(picture) => setF((x) => ({ ...x, picture }))} onError={desk.fail} />
              {!f.picture && <Field label="Or terminal text" tip="Up to six short lines. Used when there is no screenshot."><textarea className="few code" placeholder="$ my-tool --help" {...set('text')} /></Field>}
            </>}
            <div className="row"><button type="submit" className="btn solid" aria-disabled={desk.busy}>{desk.busy ? 'Saving…' : f.id ? 'Save changes' : 'Add project'}</button>{f.id && <button type="button" className="btn" onClick={() => { setF(NEW_PROJECT); desk.fail('') }}>Cancel</button>}</div>
          </div>
          {f.featured && <aside aria-label="Poster preview"><Poster i={f.id ? Math.max(0, (desk.list || []).filter((p) => p.featured).findIndex((p) => p.id === f.id)) : (desk.list || []).filter((p) => p.featured).length} p={{ ...f, title: f.title || 'Name', art, stack: f.stack || 'built with' }} /></aside>}
        </div>
      </form>
      <Mine title="Your projects" list={desk.list} name="project" note={(p) => (p.featured ? 'Most wanted' : 'Small bounty')} onEdit={edit} onRemove={remove} />
    </div>
  )
}

const NEW_POST = { id: null, slug: '', title: '', topic: '', summary: '', body: '', cover: null, published: false, published_at: null }
const SAVED = 'portfolio:unsaved-post'
const unsaved = () => { try { return { ...NEW_POST, ...JSON.parse(localStorage.getItem(SAVED)) } } catch { return NEW_POST } }

function PostForm({ onSignedOut }) {
  const desk = useDesk('posts', onSignedOut), [f, setF] = useState(unsaved), [view, setView] = useState(false), top = useRef(), text = useRef()
  const set = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  // Unsaved writing survives a closed tab
  useEffect(() => { try { if (f === NEW_POST) localStorage.removeItem(SAVED); else localStorage.setItem(SAVED, JSON.stringify(f)) } catch { /* private window */ } }, [f])

  const edit = (p) => { setF({ ...NEW_POST, ...p, cover: p.cover_url ? { src: p.cover_url, alt: p.cover_alt } : null }); setView(false); desk.setSaid(''); top.current.scrollIntoView() }
  const save = async (published) => {
    if (!f.title.trim() || !f.body.trim()) { desk.fail('A post needs a title and some text.'); return }
    const row = { title: f.title, topic: f.topic, summary: f.summary, body: f.body, cover_url: f.cover?.src || '', cover_alt: f.cover?.alt || '', published, published_at: f.published_at || (published ? new Date().toISOString() : null) }
    if (!f.id) row.slug = slugify(f.title) || `post-${Date.now()}`
    const message = !published ? (f.published ? `${f.title} is off the blog and kept as a draft.` : `${f.title} is saved as a draft. Only you can see it.`) : f.published ? `${f.title} is updated.` : `${f.title} is on the blog.`
    if (await desk.save(f.id, row, message)) { setF(NEW_POST); setView(false); top.current.scrollIntoView() }
  }
  const remove = async (p) => { if ((await desk.remove(p)) && p.id === f.id) setF(NEW_POST) }
  const addPicture = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const at = text.current.selectionStart
    try {
      const { src } = await upload(file)
      setF((x) => ({ ...x, body: `${x.body.slice(0, at).replace(/\n*$/, at ? '\n\n' : '')}![what it shows](${src})\n\n${x.body.slice(at).replace(/^\n+/, '')}` }))
    } catch (err) { desk.fail(err.message, err.status) }
  }

  return (
    <div ref={top} style={{ scrollMarginTop: 90 }}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); save(true) }}>
        <h2>{f.id ? 'Edit post' : 'New post'}</h2>
        <Result desk={desk}><a href="/blog" target="_blank">See the blog</a></Result>
        <Field label="Title"><input type="text" maxLength={160} {...set('title')} /></Field>
        <div className="two"><Field label="Topic" tip="One or two words."><input type="text" maxLength={40} {...set('topic')} /></Field><Field label="Short summary" tip="Shown under the title."><input type="text" maxLength={300} {...set('summary')} /></Field></div>
        <Picture label="Picture at the top" tip="You can leave this empty." value={f.cover} onChange={(cover) => setF((x) => ({ ...x, cover }))} onError={desk.fail} />
        {view ? <div className="draft-view"><Body body={f.body || 'Nothing written yet.'} /></div> : <>
          <label className="field">Post<span className="tip">Start a line with <code>##</code> for a heading or <code>-</code> for a list. Put <code>` ` `</code> (no spaces) above and below code. Write a link as <code>[words](https://…)</code> and bold as <code>**bold**</code>.</span><textarea ref={text} className="long code" {...set('body')} /></label>
          <Field label="Add a picture inside the post" tip="It goes in where your cursor is."><input type="file" accept="image/png,image/jpeg,image/webp" onChange={addPicture} /></Field>
        </>}
        <div className="row">
          <button type="submit" className="btn solid" aria-disabled={desk.busy}>{desk.busy ? 'Saving…' : f.published ? 'Save changes' : 'Publish'}</button>
          <button type="button" className="btn" onClick={() => save(false)}>{f.published ? 'Take off the blog' : 'Save as draft'}</button>
          <button type="button" className="btn" aria-pressed={view} onClick={() => setView(!view)}>{view ? 'Back to writing' : 'Preview'}</button>
          {f.id && <button type="button" className="btn" onClick={() => { setF(NEW_POST); desk.fail('') }}>Cancel</button>}
        </div>
      </form>
      <Mine title="Your posts" list={desk.list} name="post" note={(p) => (p.published ? 'On the blog' : 'Draft')} onEdit={edit} onRemove={remove} />
    </div>
  )
}

function Door({ state, onState }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), change = state === 'change'
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const d = Object.fromEntries(new FormData(e.currentTarget))
    if (change && d.password.length < 12) { setError('Use at least 12 characters.'); return }
    if (change && d.password !== d.again) { setError('The two passwords don’t match.'); return }
    setBusy(true); setError('')
    try { onState((await call('/api/session', change ? 'PUT' : 'POST', d)).state) } catch (err) { setError(err.message); if (change && err.status === 401) onState('out') }
    setBusy(false)
  }
  return (
    <div style={{ maxWidth: 480, paddingBottom: 96 }}>
      <div className="head"><h1>{change ? 'Pick your own password' : 'Captain only'}</h1><p className="lead">{change ? 'The one you just used was temporary. This page opens once you replace it.' : 'If you’re not Aditya, there is nothing in here for you.'}</p></div>
      <form noValidate onSubmit={submit} key={state}>
        {change ? <>
          <Field label="New password" tip="At least 12 characters."><input type="password" name="password" autoComplete="new-password" /></Field>
          <Field label="Same again"><input type="password" name="again" autoComplete="new-password" /></Field>
        </> : <>
          <Field label="Email"><input type="email" name="email" autoComplete="username" /></Field>
          <Field label="Password"><input type="password" name="password" autoComplete="current-password" /></Field>
        </>}
        <p className="err" role="alert">{error}</p>
        <div><button type="submit" className="btn solid" aria-disabled={busy}>{busy ? 'One moment…' : change ? 'Save password' : 'Sign in'}</button></div>
      </form>
    </div>
  )
}

export default function Captain() {
  const [state, setState] = useState('checking'), [tab, setTab] = useState('project')
  const signedOut = useCallback(() => setState('out'), [])
  useEffect(() => { call('/api/session').then((s) => setState(s.state), () => setState('out')) }, [])

  if (state === 'checking') return <section className="wrap sec"><p role="status">Checking who you are…</p></section>
  if (state !== 'ready') return <section className="wrap sec"><Door state={state} onState={setState} /></section>
  return (
    <section className="wrap sec desk">
      <div className="deskhead"><h1>Captain’s desk</h1><button type="button" className="btn" onClick={() => call('/api/session', 'DELETE').then(signedOut, signedOut)}>Sign out</button></div>
      <div className="seg" role="tablist" aria-label="What to add">
        {[['project', 'Add a project'], ['blog', 'Add a blog post']].map(([id, label]) => <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <div role="tabpanel" id="panel-project" aria-labelledby="tab-project" hidden={tab !== 'project'}><ProjectForm onSignedOut={signedOut} /></div>
      <div role="tabpanel" id="panel-blog" aria-labelledby="tab-blog" hidden={tab !== 'blog'}><PostForm onSignedOut={signedOut} /></div>
    </section>
  )
}
