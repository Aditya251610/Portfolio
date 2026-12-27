'use client'

import { useEffect, useRef, useState } from 'react'
import { dust } from '@/lib/effects'

const TOOLS = [['read', 'Look inside', 'list_issues'], ['write', 'Take one thing', 'create_issue'], ['drop', 'Eat the fridge', 'drop_database']]

export default function FridgeDemo({ fridge }) {
  const [tool, setTool] = useState('write'), [allow, setAllow] = useState({ read: true, write: false }), [revoked, setRevoked] = useState(false)
  const canvas = useRef(), luffy = useRef(), stop = useRef(() => {})
  useEffect(() => () => stop.current(), [])

  const name = TOOLS.find((t) => t[0] === tool)[2], need = `repo:${tool}`
  let v
  if (revoked) v = ['401', 'Token revoked', 'Out of the kitchen until you give it a new token.']
  else if (tool === 'drop') v = ['403', 'Blocked', 'No permission here covers drop_database, and asking nicely won’t change that.']
  else if (!allow[tool]) v = ['403', 'Not granted', `${name} needs ${need}. Wanting it badly is not a permission.`]
  else v = ['200', 'Allowed', `${need} covers ${name}, so the fridge opens.`]
  const open = v[0] === '200'

  const revoke = () => { stop.current(); if (open) stop.current = dust(canvas.current, luffy.current); setRevoked(!revoked) }
  const keys = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const n = (TOOLS.findIndex((t) => t[0] === tool) + step + 3) % 3
    setTool(TOOLS[n][0])
    e.currentTarget.querySelectorAll('[role=radio]')[n].focus()
  }
  const flip = (k) => setAllow({ ...allow, [k]: !allow[k] })

  return (
    <div className="scene rv">
      <div className="panel ctl"><div className="in">
        <div role="radiogroup" aria-label="The agent wants to" onKeyDown={keys}><h3>The agent wants to</h3>
          {TOOLS.map(([id, label, code]) => <button key={id} type="button" className="opt" role="radio" aria-checked={tool === id} tabIndex={tool === id ? 0 : -1} onClick={() => setTool(id)}><i /><b>{label}</b><code>{code}</code></button>)}
        </div>
        <div><h3>You allow</h3>
          <button type="button" className="opt sw" role="switch" aria-checked={allow.read} onClick={() => flip('read')}><i /><b>Looking</b><code>repo:read</code></button>
          <button type="button" className="opt sw" role="switch" aria-checked={allow.write} onClick={() => flip('write')}><i /><b>Taking</b><code>repo:write</code></button>
        </div>
        <button type="button" className="btn revoke" onClick={revoke}>{revoked ? 'Give it a new token' : 'Revoke its token'}</button>
      </div></div>
      <div className={`panel verdict ${open ? 'yes' : revoked ? 'no gone' : 'no'}`}><div className="in">
        <div className="fx" />
        {fridge}
        <img className="luffy" ref={luffy} draggable={false} src="/art/luffy.webp" width="856" height="708" alt="Luffy from One Piece in a fake moustache and a bowler hat, eating from a very full plate" />
        <canvas className="dust" ref={canvas} aria-hidden="true" />
        <div className="why" aria-live="polite"><b className="code">{v[0]}</b><div><h3>{v[1]}</h3><p>{v[2]}</p></div></div>
      </div></div>
      <div className="log"><span>agent calls <b>{name}</b></span><span>token {revoked ? 'revoked' : 'valid'}</span><span>needs {tool === 'drop' ? 'repo:admin' : need}: {tool === 'drop' ? 'not on offer' : allow[tool] ? 'granted' : 'missing'}</span><span>{v[0]}, written to the trace</span><span className="demo">Demo, no real tools are called</span></div>
    </div>
  )
}
