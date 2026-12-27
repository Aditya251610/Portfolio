import Go from '@/components/Go'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return <section className="wrap sec last"><div className="head start"><h1>Not on this map</h1><p className="lead">There is no page at this address. It moved, or it never existed.</p><Go href="/" className="btn solid">Back to home</Go></div></section>
}
