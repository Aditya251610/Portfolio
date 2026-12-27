import Go from '@/components/Go'
import { By, Paper, Short } from '@/components/News'
import { getPosts } from '@/lib/content'
import { story } from '@/lib/post'

export const metadata = { title: 'Blog', alternates: { canonical: '/blog' }, description: 'Notes by Aditya Sharma on auth, AI agents and whatever broke that week.' }

export default async function Blog() {
  const [lead, ...others] = (await getPosts()).map(story), side = others.slice(0, 2), more = others.slice(2)
  return (
    <Paper>
      <div className="mast"><h1>News Coo</h1><p>Notes on auth, agents and whatever broke that week. Delivered by seagull, so expect delays.</p></div>
      {!lead ? (
        <div className="quiet-news"><h2>Nothing in print yet</h2><p>I haven’t published a post so far. The seagull is on standby and complaining about it.</p><Go href="/projects" className="btn">See my projects</Go></div>
      ) : (
        <div className={`press${side.length ? '' : ' alone'}`}>
          <article className="st lead1">
            {lead.cover_url && <div className="fig"><img draggable={false} src={lead.cover_url} alt={lead.cover_alt} /></div>}
            <By p={lead} /><h2><Go href={`/blog/${lead.slug}`}>{lead.title}</Go></h2><p className="tz">{lead.teaser}</p>
            {lead.hasSummary && lead.intro && <p className="tz2">{lead.intro}</p>}
          </article>
          {side.length > 0 && <div className="side">{side.map((p) => <Short key={p.slug} p={p} />)}</div>}
        </div>
      )}
      {more.length > 0 && <div className="more">{more.map((p) => <Short key={p.slug} p={p} />)}</div>}
    </Paper>
  )
}
