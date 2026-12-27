import { longDate } from '@/lib/text'
import Go from './Go'

export const By = ({ p }) => <p className="by">{p.topic}, {longDate(p.published_at)}</p>
export const Short = ({ p }) => <article className="st"><By p={p} /><h3><Go href={`/blog/${p.slug}`}>{p.title}</Go></h3><p className="tz">{p.teaser}</p></article>
export const Paper = ({ children }) => <section className="wrap sec"><div className="paper">{children}</div></section>
