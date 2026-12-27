'use client'

import { useState } from 'react'
import Poster from './Poster'
import { Features, Links } from './ProjectParts'

// The first project. Its poster turns over.
export default function LeadProject({ p }) {
  const [on, setOn] = useState(false)
  return (
    <article className="panel lead-case" id={p.slug}><div className="in">
      <div className="art"><div className="lines" /><div className={`vol${on ? ' on' : ''}`}><div className="book">
        <button type="button" className="face front" onClick={() => setOn(true)}><span className="sr">Turn over the {p.title} poster</span><Poster p={p} i={0} /></button>
        <div className="face back"><div className="blurb"><h3>Last seen</h3><p>{p.poster_note || p.summary}</p><p className="small"><b>Built with</b><br />{p.stack}</p><div className="row"><button type="button" className="btn" onClick={() => setOn(false)}>Turn it back</button></div></div></div>
      </div></div></div>
      <div className="txt"><h2>{p.title}</h2><p className="lead">{p.summary}</p><Features p={p} /><Links p={p} /></div>
    </div></article>
  )
}
