const COLOURS = ['#EE7463', '#7FC596', '#FFC93C', '#86C1E3', '#EE7463', '#FFC93C']
export const colour = (i) => (i < 6 ? COLOURS[i] : COLOURS[i % 4])

// Projects without a picture or text show what they are built with
const stackLines = (p) => (p.stack || p.title).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5)

const Lines = ({ lines }) => <div className="term">{lines.map((l, i) => <div key={i}>{l}</div>)}</div>

const Bars = ({ groups }) => (
  <div className="chart">{groups.map((g) => [
    <em key={g.name}>{g.name}</em>,
    ...g.bars.map((b) => <div className="bar" key={g.name + b.label}><span>{b.label}</span><i className={b.hot ? 'hot' : ''} style={{ width: `${b.width}%` }} /><b>{b.value}</b></div>),
  ])}</div>
)

export function Art({ p, className }) {
  const a = p.art
  if (a?.type === 'image') {
    const tall = a.h / a.w > 0.62
    return <img className={className} draggable={false} src={a.src} alt={a.alt || `${p.title} screenshot`} width={a.w} height={a.h} style={tall ? { aspectRatio: '1.62', objectFit: 'cover', objectPosition: 'top' } : undefined} />
  }
  if (a?.type === 'bars') return <Bars groups={a.groups} />
  return <Lines lines={a?.lines?.length ? a.lines : stackLines(p)} />
}

// Long names break in two near the middle
function nameLines(t) {
  if (t.length <= 13) return [t]
  const cuts = [...t.matchAll(/[\s-]/g)].map((m) => m.index)
  if (!cuts.length) return [t]
  const cut = cuts.reduce((a, b) => (Math.abs(b - t.length * 0.6) < Math.abs(a - t.length * 0.6) ? b : a))
  return [t.slice(0, cut), t.slice(cut + 1)]
}

export default function Poster({ p, i, small = false }) {
  const name = nameLines(p.title), longest = Math.max(...name.map((n) => n.length))
  const line = (p.poster_line || 'Dead or alive').toUpperCase()
  return (
    <div className="wp" style={{ '--c': colour(i) }}>
      <div className="w">WANTED</div>
      <div className="pic">{small && p.poster_lines?.length ? <Lines lines={p.poster_lines} /> : <Art p={p} className="shot" />}</div>
      <div className="doa" style={{ fontSize: `max(11px,${line.length < 22 ? 5.6 : Math.min(4.9, 127 / line.length)}cqw)` }}>{line}</div>
      <div className="nm" style={{ fontSize: `${Math.min(name.length > 1 ? 15 : 24, 125 / longest).toFixed(1)}cqw` }}>{name.map((n, k) => <span key={k}>{n}</span>)}</div>
      <div className="bn">{p.bounty ? <><b>฿{p.bounty}</b><span>{p.bounty_unit}</span></> : <span>Bounty not set yet</span>}</div>
    </div>
  )
}
