import { Dela_Gothic_One, JetBrains_Mono, Playfair_Display, Zen_Kaku_Gothic_New } from 'next/font/google'
import Shell from '@/components/Shell'
import { getPosts } from '@/lib/content'
import { SITE } from '@/lib/site'
import './design.css'
import './site.css'

const display = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--f-display', display: 'swap' })
const text = Zen_Kaku_Gothic_New({ weight: ['500', '700', '900'], subsets: ['latin'], variable: '--f-text', display: 'swap' })
const mono = JetBrains_Mono({ weight: ['500', '700'], subsets: ['latin'], variable: '--f-mono', display: 'swap', preload: false })
const news = Playfair_Display({ weight: '900', subsets: ['latin'], variable: '--f-news', display: 'swap', preload: false })

const title = 'Aditya Sharma, software engineer'
const description = 'Aditya Sharma is a software engineer at Coforge in Bengaluru. He builds the parts that decide what AI agents are allowed to do.'

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: title, template: '%s | Aditya Sharma' },
  description,
  openGraph: { type: 'website', siteName: 'Aditya Sharma', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'I decide what AI agents are allowed to do. Aditya Sharma, software engineer.' }] },
  twitter: { card: 'summary_large_image' },
}

export const viewport = { themeColor: '#FBF6EA' }

export default async function Layout({ children }) {
  // The Blog tab shows once something is published. If the database is away, show it and let the page explain.
  const hasBlog = await getPosts().then((posts) => posts.length > 0, () => true)
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable} ${news.variable}`}>
      <body><Shell hasBlog={hasBlog}>{children}</Shell></body>
    </html>
  )
}
