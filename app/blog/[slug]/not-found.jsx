import Go from '@/components/Go'
import { Paper } from '@/components/News'

export default function MissingPost() {
  return <Paper><div className="quiet-news"><h1>That page is missing</h1><p>This post was taken down, or the link has a typo.</p><Go href="/blog" className="btn">See all posts</Go></div></Paper>
}
