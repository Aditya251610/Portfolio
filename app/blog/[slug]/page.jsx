import { notFound } from 'next/navigation'
import Go from '@/components/Go'
import { Paper, Short } from '@/components/News'
import { getPosts } from '@/lib/content'
import { Body, story } from '@/lib/post'
import { longDate } from '@/lib/text'

export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }))

async function find(params) {
  const { slug } = await params, posts = (await getPosts()).map(story), at = posts.findIndex((p) => p.slug === slug)
  if (at < 0) notFound()
  return { p: posts[at], others: [...posts.slice(at + 1), ...posts.slice(0, at)].slice(0, 2) }
}

export async function generateMetadata({ params }) {
  const { p } = await find(params)
  const images = p.cover_url ? [{ url: p.cover_url, alt: p.cover_alt }] : ['/og.jpg']
  return { title: p.title, description: p.teaser, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: 'article', title: p.title, description: p.teaser, publishedTime: p.published_at, images } }
}

export default async function Post({ params }) {
  const { p, others } = await find(params)
  return (
    <Paper>
      <article className="read">
        <div className="top"><Go href="/blog" className="flag">News Coo</Go><Go href="/blog" className="btn">See all posts</Go></div>
        <header><h1>{p.title}</h1>{p.hasSummary && <p className="lead">{p.teaser}</p>}<p className="by">By Aditya Sharma, {longDate(p.published_at)}. {p.mins} min read.</p></header>
        {p.cover_url && <div className="fig big"><img draggable={false} src={p.cover_url} alt={p.cover_alt} /></div>}
        <Body body={p.body} />
      </article>
      {others.length > 0 && <div className="also"><h2>More posts</h2><div className="more">{others.map((x) => <Short key={x.slug} p={x} />)}</div></div>}
    </Paper>
  )
}
