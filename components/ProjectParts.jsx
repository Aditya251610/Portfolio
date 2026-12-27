export const Links = ({ p }) => (p.live_url || p.repo_url) ? (
  <div className="row">
    {p.live_url && <a className="btn solid" href={p.live_url} target="_blank" rel="noopener">{p.live_label || `Open ${p.title}`}</a>}
    {p.repo_url && <a className="btn" href={p.repo_url} target="_blank" rel="noopener" aria-label={`See the code for ${p.title}`}>See the code</a>}
  </div>
) : null

export const Features = ({ p }) => p.features?.length ? <ul className="feat">{p.features.map((f) => <li key={f}>{f}</li>)}</ul> : null
