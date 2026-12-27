import LeadProject from '@/components/LeadProject'
import { Art } from '@/components/Poster'
import { Features, Links } from '@/components/ProjectParts'
import { getProjects } from '@/lib/content'

const Wide = ({ p }) => (
  <article className="panel wide" id={p.slug}><div className="in">
    <div className="art"><Art p={p} /></div>
    <div className="txt"><div><h2>{p.title}</h2><p className="lead">{p.summary}</p></div><div><Features p={p} /><Links p={p} /></div></div>
  </div></article>
)

const Panel = ({ p }) => (
  <article className="panel" id={p.slug}><div className="in">
    <div className={`art${p.art?.type === 'image' ? ' pictured' : ''}`}><Art p={p} /></div>
    <div className="txt"><h2>{p.title}</h2>{p.bounty && <p className="price">฿{p.bounty} <span>{p.bounty_unit}</span></p>}<p>{p.summary}</p><Features p={p} /><Links p={p} /></div>
  </div></article>
)

const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']

export const metadata = { title: 'Projects', alternates: { canonical: '/projects' }, description: 'OpenTool, SafePayAI, SwiftToken and the other projects Aditya Sharma has built, with links to the code.' }

export default async function Projects() {
  const { wanted, small } = await getProjects()
  const [lead, second, ...others] = wanted
  const wide = second?.art?.type === 'image'
  const rest = second && !wide ? [second, ...others] : others
  const count = NUMBERS[wanted.length] || wanted.length
  return (
    <section className="wrap sec">
      <div className="head"><h1>Most wanted</h1><p className="lead">{wanted.length ? `${count} project${wanted.length === 1 ? '' : 's'} of mine with a price on ${wanted.length === 1 ? 'its head' : 'their heads'}.` : 'Nobody is wanted right now.'}</p></div>
      {lead && <LeadProject p={lead} />}
      {wide && <Wide p={second} />}
      {rest.length > 0 && <div className={`quad${rest.length === 4 ? ' four' : ''}`}>{rest.map((p) => <Panel key={p.slug} p={p} />)}</div>}
      {small.length > 0 && <>
        <div className="head lesser"><h2>Small bounties</h2><p className="lead">Older and smaller projects. The Marines have not asked about any of them.</p></div>
        <div className="rows">{small.map((p) => <div key={p.slug} id={p.slug}><h3>{p.title}</h3><p>{p.summary}</p>{(p.repo_url || p.live_url) && <a href={p.repo_url || p.live_url} target="_blank" rel="noopener" aria-label={`${p.repo_url ? 'See the code for' : 'Open'} ${p.title}`}>{p.repo_url ? 'See the code' : 'Open it'}</a>}</div>)}</div>
      </>}
    </section>
  )
}
