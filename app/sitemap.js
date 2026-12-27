import { getPosts } from '@/lib/content'
import { SITE } from '@/lib/site'

export default async function sitemap() {
  const posts = await getPosts()
  return [...['', '/projects', ...(posts.length ? ['/blog'] : []), '/contact'].map((p) => ({ url: SITE + p })), ...posts.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.updated_at }))]
}
