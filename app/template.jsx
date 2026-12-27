// A template mounts again on every page change, which plays the page-turn in design.css
export default function Template({ children }) {
  return <div className="page">{children}</div>
}
