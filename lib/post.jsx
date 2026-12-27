// Plain text to page: ## heading, - list, ``` code, ![alt](link), blank line between paragraphs
export function parse(body) {
  const out = [], lines = String(body).replace(/\r/g, '').split('\n')
  let para = [], list = null, code = null
  const flush = () => {
    if (para.length) out.push({ kind: 'p', text: para.join(' ') })
    if (list) out.push({ kind: 'list', items: list })
    para = []; list = null
  }
  for (const l of lines) {
    if (l.startsWith('```')) {
      if (code) { out.push({ kind: 'code', text: code.join('\n') }); code = null } else { flush(); code = [] }
      continue
    }
    if (code) { code.push(l); continue }
    const img = l.trim().match(/^!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)$/)
    if (img) { flush(); out.push({ kind: 'img', text: img[1], src: img[2] }) }
    else if (/^#{1,2} /.test(l)) { flush(); out.push({ kind: 'h2', text: l.replace(/^#+ /, '') }) }
    else if (/^#{3,} /.test(l)) { flush(); out.push({ kind: 'h3', text: l.replace(/^#+ /, '') }) }
    else if (/^[-*] /.test(l)) { if (para.length) flush(); (list = list || []).push(l.slice(2)) }
    else if (!l.trim()) flush()
    else { if (list) flush(); para.push(l.trim()) }
  }
  if (code) out.push({ kind: 'code', text: code.join('\n') })
  flush()
  return out
}

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/

function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (i % 2 === 0) return part
    if (part[0] === '`') return <code key={i}>{part.slice(1, -1)}</code>
    if (part[0] === '*') return <strong key={i}>{part.slice(2, -2)}</strong>
    const [, label, href] = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    return <a key={i} href={href} target="_blank" rel="noopener">{label}</a>
  })
}

const plain = (s) => s.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

export function Body({ body }) {
  return (
    <div className="body">
      {parse(body).map((b, i) => {
        if (b.kind === 'h2') return <h2 key={i}><Inline text={b.text} /></h2>
        if (b.kind === 'h3') return <h3 key={i}><Inline text={b.text} /></h3>
        if (b.kind === 'code') return <pre key={i} tabIndex={0}><code>{b.text}</code></pre>
        if (b.kind === 'list') return <ul key={i}>{b.items.map((x, n) => <li key={n}><Inline text={x} /></li>)}</ul>
        if (b.kind === 'img') return <img key={i} className="inl" loading="lazy" src={b.src} alt={b.text} />
        return <p key={i}><Inline text={b.text} /></p>
      })}
    </div>
  )
}

// What the front page and the post page show about one post
export function story(p) {
  const first = plain(parse(p.body).find((b) => b.kind === 'p')?.text || '')
  const cut = first.length > 150 ? `${first.slice(0, 147).replace(/\s+\S*$/, '')}…` : first
  return { ...p, teaser: p.summary || cut, intro: first, hasSummary: !!p.summary, mins: Math.max(1, Math.round(p.body.split(/\s+/).length / 220)) }
}
