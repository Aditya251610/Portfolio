'use client'

import { useRef, useState } from 'react'
import Go from './Go'
import Poster from './Poster'
import { useGo } from './Shell'

// The cylinder of wanted posters. It grows with the number of projects.
export default function Shelf({ wanted }) {
  const go = useGo()
  const [turn, setTurn] = useState(0)
  const startX = useRef(null), dragged = useRef(false)
  const n = wanted.length
  if (!n) return null
  const slots = n * Math.ceil(12 / n), step = 360 / slots, front = wanted[((turn % n) + n) % n]
  const reach = (1.0805 / (2 * Math.tan(Math.PI / slots))).toFixed(3)

  const pick = (i) => {
    if (dragged.current) return
    let d = i - ((turn % slots) + slots) % slots
    if (d > slots / 2) d -= slots
    if (d < -slots / 2) d += slots
    if (d) setTurn(turn + d); else go(`/projects#${front.slug}`)
  }
  const end = (e) => {
    if (startX.current == null) return
    const dx = e.clientX - startX.current
    startX.current = null
    if (Math.abs(dx) < 30) return
    dragged.current = true
    setTimeout(() => { dragged.current = false }, 60)
    setTurn(turn + (dx < 0 ? 1 : -1))
  }

  return (
    <section className="sec"><div className="wrap shelf">
      <div className="about">
        <h2>What I build on my own</h2><p className="lead">The same problems as work, minus the meetings.</p>
        <div className="now">
          {wanted.map((p) => <div key={p.slug} aria-hidden="true"><h3 className="big-name">{p.title}</h3><p>{p.summary}</p></div>)}
          <div aria-live="polite"><h3 className="big-name">{front.title}</h3><p>{front.summary}</p></div>
        </div>
        <div className="row"><button type="button" className="btn sq" onClick={() => setTurn(turn - 1)} aria-label="Previous project">←</button><button type="button" className="btn sq" onClick={() => setTurn(turn + 1)} aria-label="Next project">→</button><Go href="/projects" className="btn solid">See all projects</Go></div>
      </div>
      <div className="stage" style={{ '--r': `calc(var(--w)*${reach})` }} onPointerDown={(e) => { startX.current = e.clientX; dragged.current = false }} onPointerUp={end} onPointerCancel={() => { startX.current = null }}>
        <div className="ring" style={{ transform: `translateZ(calc(var(--r)*-1)) rotateY(${-step * turn}deg)` }}>
          {Array.from({ length: slots }, (_, i) => <button key={i} type="button" className="slot" style={{ '--a': `${i * step}deg` }} onClick={() => pick(i)} tabIndex={-1} aria-hidden="true"><Poster p={wanted[i % n]} i={i % n} small /></button>)}
        </div>
      </div>
    </div></section>
  )
}
