'use client'

import Link from 'next/link'
import { useGo } from './Shell'

// A normal link that lets the page fade out before the next one arrives
export default function Go({ href, children, ...rest }) {
  const go = useGo()
  const click = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(href)
  }
  return <Link href={href} onClick={click} {...rest}>{children}</Link>
}
