'use client'

import { usePathname, useRouter } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { EMAIL, GITHUB, LINKEDIN } from '@/lib/site'
import Go from './Go'

const TABS = [['/', 'Home'], ['/projects', 'Projects'], ['/blog', 'Blog'], ['/contact', 'Contact']]
const HUES = { '': 'h-home', projects: 'h-projects', blog: 'h-blog', contact: 'h-contact', captain: 'h-write' }

const GoContext = createContext(() => {})
export const useGo = () => useContext(GoContext)

// Header, footer and page colour, plus the short fade before a page change
export default function Shell({ children }) {
  const pathname = usePathname(), router = useRouter(), timer = useRef()
  const [leaving, setLeaving] = useState(false)

  const go = useCallback((to) => {
    clearTimeout(timer.current)
    if (to.split('#')[0] === pathname || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(to); return }
    setLeaving(true)
    timer.current = setTimeout(() => { setLeaving(false); router.push(to) }, 110)
  }, [pathname, router])
  useEffect(() => () => clearTimeout(timer.current), [])

  const section = pathname.split('/')[1]
  return (
    <GoContext.Provider value={go}>
      <div className={`app ${HUES[section] || 'h-home'}`}>
        <div className={`shell${leaving ? ' leaving' : ''}`}>
          <a className="skip" href="#main">Skip to content</a>
          <header className="nav"><div className="wrap">
            <Go href="/" className="name">Aditya Sharma</Go>
            <nav className="tabs" aria-label="Pages">
              {TABS.map(([to, label]) => <Go key={to} href={to} className="tab" aria-current={`/${section}` === to ? 'page' : undefined}>{label}</Go>)}
            </nav>
          </div></header>
          <main id="main" tabIndex={-1}>{children}</main>
          <footer className="foot"><div className="wrap">
            <div className="links"><a href={`mailto:${EMAIL}`}>Email</a><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a></div>
            <p className="small">One Piece is by Eiichiro Oda and belongs to him and his publishers. This is a fan’s portfolio with no affiliation, and the bounty is not redeemable.</p>
          </div></footer>
        </div>
      </div>
    </GoContext.Provider>
  )
}
