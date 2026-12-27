// How I got here, Avid Assist and Content Core: words and drawings only
export default function HomeStory() {
  return (
    <>
<section className="wrap sec">
    <div className="head"><h2>How I got here</h2></div>
    <div className="strip story rv">
      <div className="panel"><div className="in tone"><b className="year">2021</b><p>I started a B.Tech in computer science at SRM, specialising in Big Data Analytics. I left with a CGPA of 8.37 and more side projects than the course asked for.</p></div></div>
      <div className="panel"><div className="in"><b className="year">2025</b><p>I joined Coforge (formerly Encora) as a fresher in August. The first six months were training.</p></div></div>
      <div className="panel hot"><div className="in"><b className="year">2026</b><p>Since February I’ve been on Avid Content Core, the media platform of our client Avid. I work on its AI agents and its recommendations.</p></div></div>
    </div>
  </section>

  <section className="wrap sec">
    <div className="intro">
      <h2>What I’m shipping: Avid Assist</h2>
      <div className="cols"><p>Avid makes software for editing film and TV and for running newsrooms. Avid Assist is the AI agent layer of Avid Content Core, first shown in September 2026. It lets media companies build agents for jobs like syncing footage, transcribing dialogue and organising projects.</p>
      <p>An agent only gets the access of the person running it, and anything that can’t be undone waits for a yes. I work on the part in red. I’m employed by Coforge, and Avid is our client.</p></div>
    </div>
    <div className="strip gates rv">
      <div className="panel"><div className="in tone"><div className="bubble"><svg viewBox="0 0 180 138" aria-hidden="true"><path d="M90 5C142 5 175 28 175 57S142 108 100 109L74 133 73 108C32 104 5 85 5 57S38 5 90 5Z" fill="#fff" stroke="#15110F" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg><p>Sync yesterday’s footage.</p></div><p className="who">An editor asks an agent</p></div></div>
      <div className="panel hot"><div className="in"><ol>
        <li><svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true"><path d="M44 2l16 20 16-20" fill="none" stroke="#15110F" strokeWidth="7"/><rect x="18" y="20" width="84" height="70" rx="8" fill="#fff" stroke="#15110F" strokeWidth="5"/><rect x="50" y="26" width="20" height="7" rx="3.5" fill="#15110F"/><rect x="28" y="42" width="28" height="36" rx="3" fill="#FFC93C" stroke="#15110F" strokeWidth="3.5"/><circle cx="42" cy="54" r="6" fill="#15110F"/><path d="M31 76q1-13 11-13t11 13z" fill="#15110F"/><path d="M65 48h27M65 60h27M65 72h16" stroke="#15110F" strokeWidth="5" strokeLinecap="round"/></svg><h3>Sign-in</h3><p>Who is this agent, and who is it working for?</p></li>
        <li><svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true"><rect x="6" y="6" width="108" height="13" rx="4" fill="#fff" stroke="#15110F" strokeWidth="5"/><g fill="#fff" stroke="#15110F" strokeWidth="4.5" strokeLinejoin="round"><path d="M30 19v8M60 19v8" /><path d="M23 27a12 12 0 1 0 14 0v11h-14zM25 50h10v36q-5 6-10 0z"/><path d="M48 27h24v17h-24zM56 44h8v42q-4 5-8 0z" fill="#FFC93C"/></g><g stroke="#15110F" strokeWidth="4.5"><path d="M92 19v14" /><path d="M83 50v-8a9 9 0 0 1 18 0v8" fill="none"/><rect x="76" y="49" width="32" height="27" rx="5" fill="#fff"/></g><circle cx="92" cy="61" r="4" fill="#15110F"/><path d="M92 62v7" stroke="#15110F" strokeWidth="4"/></svg><h3>Tools</h3><p>Which tools can it use, and which stay locked?</p></li>
        <li><svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true"><path d="M20 4h50l18 18v70H20z" fill="#fff" stroke="#15110F" strokeWidth="5" strokeLinejoin="round"/><path d="M70 4v18h18" fill="none" stroke="#15110F" strokeWidth="4"/><path d="M31 34h42M31 72h26" stroke="#15110F" strokeWidth="4.5" strokeLinecap="round"/><path d="M30 46h48M30 59h34" stroke="#15110F" strokeWidth="11"/><g transform="translate(66 62) rotate(-38)"><path d="M0-4l10-5v18l-10-5z" fill="#15110F"/><rect x="10" y="-10" width="42" height="20" rx="4" fill="#FFC93C" stroke="#15110F" strokeWidth="4.5"/><path d="M40-10v20" stroke="#15110F" strokeWidth="4"/></g></svg><h3>Guardrails</h3><p>Is the answer safe, with personal data taken out?</p></li>
      </ol></div></div>
      <div className="panel"><div className="in tone"><div className="bubble end"><svg viewBox="0 0 180 138" aria-hidden="true"><path d="M90 5C142 5 175 28 175 57S142 108 100 109L74 133 73 108C32 104 5 85 5 57S38 5 90 5Z" fill="#fff" stroke="#15110F" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg><p>Synced. That’s all I touched.</p></div><p className="who">The agent answers</p></div></div>
    </div>
    <p className="small soft note">An example request, simplified.</p>
  </section>

  <section className="wrap sec">
    <div className="intro">
      <h2>What Content Core suggests next</h2>
      <div className="cols"><p>Content Core also has a recommendations engine. It suggests media assets to the editors and journalists using the platform.</p>
      <p>I built the first version of both ends, again in red. Then I worked with DevOps to get it into production.</p></div>
    </div>
    <ol className="strip pipe rv">
      <li className="panel hot"><div className="in"><h3>Event service</h3><p>Collects events, checks them and sends them where they need to go.</p></div></li>
      <li className="panel"><div className="in"><h3>Engine</h3><p>Works out what to suggest.</p></div></li>
      <li className="panel hot"><div className="in"><h3>Recommendations API</h3><p>Serves the suggestions to the platform.</p></div></li>
      <li className="panel"><div className="in tone"><h3>The newsroom</h3><p>Editors and journalists see them.</p></div></li>
    </ol>
  </section>

    </>
  )
}
