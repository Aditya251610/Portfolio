import Fridge from '@/components/Fridge'
import FridgeDemo from '@/components/FridgeDemo'
import Go from '@/components/Go'
import HomeStory from '@/components/HomeStory'
import Shelf from '@/components/Shelf'
import Tags from '@/components/Tags'
import { getProjects } from '@/lib/content'

const STACK = ['Go', 'TypeScript', 'Python', 'MCP', 'OAuth 2.1', 'Kafka', 'Kubernetes', 'Istio', 'OPA', 'gRPC', 'DynamoDB', 'Valkey']

export const metadata = { alternates: { canonical: '/' } }

export default async function Home() {
  const { wanted } = await getProjects()
  return (
    <>
      <section className="wrap hero"><div className="pair">
        <div className="panel pl"><div className="in say">
          <h1>I decide what AI agents are allowed to do.</h1>
          <p className="lead">I’m Aditya, a software engineer at Coforge in Bengaluru. Companies keep handing AI agents the keys to everything. I build the locks.</p>
          <div className="row"><Go href="/projects" className="btn solid">See my projects</Go><Go href="/contact" className="btn">Send a message</Go></div>
        </div></div>
        <div className="panel pr"><div className="in stagey">
          <div className="lines" />
          <picture>
            <source media="(max-width: 860px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
            <img className="me" fetchPriority="high" draggable={false} src="/art/poster.webp" width="1100" height="1555" alt="Wanted poster of Aditya Sharma, drawn as a pirate with short faded hair, a beard, a stitched scar across the nose, a fur collar and a cigar. Bounty 133,000,000." />
          </picture>
        </div></div>
      </div></section>
      <HomeStory />
      <section className="wrap sec">
        <div className="head"><h2>In short, an agent is Luffy near a fridge</h2><p className="lead">It means well and it will eat everything. Pick what it asks for, then decide what it gets.</p></div>
        <FridgeDemo fridge={<Fridge />} />
      </section>
      {wanted.length > 0 && <Shelf wanted={wanted} />}
      <section className="wrap sec"><div className="kit">
        <div className="about"><h2>What I work with</h2><p className="lead">Go, TypeScript and Python first, then whatever the system needs. You can throw the tags around. It serves no purpose.</p></div>
        <Tags items={STACK} />
      </div></section>
      <section className="wrap sec"><div className="off">
        <h2>When I’m off</h2>
        <p className="lead">I’m learning Rust and playing FC Mobile. If the ship goes down, I’m saving my copy of Designing <span style={{ whiteSpace: 'nowrap' }}>Data-Intensive</span> Applications.</p>
      </div></section>
      <section className="wrap sec last"><div className="panel hot ending"><div className="in"><h2>Got an agent that needs supervision?</h2><Go href="/contact" className="btn solid">Send me a message</Go></div></div></section>
    </>
  )
}
