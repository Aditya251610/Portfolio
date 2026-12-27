'use client'

import { useEffect, useRef } from 'react'
import { throwable } from '@/lib/effects'

export default function Tags({ items }) {
  const pool = useRef()
  useEffect(() => throwable(pool.current), [])
  return <div className="pool" ref={pool}>{items.map((x) => <span className="tag" key={x}>{x}</span>)}</div>
}
