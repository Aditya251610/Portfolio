'use client'

export default function PageError({ reset }) {
  return <section className="wrap sec last"><div className="head start"><h1>Something broke</h1><p className="lead">This page did not load. That one is on my side.</p><button type="button" className="btn solid" onClick={reset}>Try again</button></div></section>
}
