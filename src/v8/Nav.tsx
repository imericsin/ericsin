import { Fragment } from 'react'
import { useLocation } from 'react-router-dom'
import Go from '../v7/Go'
import { Links } from './Copy'
import { useInk } from './useInk'

export const PAGES = [['Index', '/'], ['Work', '/work'], ['Archives', '/archives']]

/** What scrolls under the bottom line blurs, with no white over it (Eric's ask):
    each layer blurs twice as much as the last, a step further down. */
const Fade = ({ page }: { page?: string }) => (
  <div className="fade" data-page={page} aria-hidden>
    {[0.2, 0.4, 0.8, 1.6, 3.1, 6.3, 12.5, 25].map((blur, i) => {
      const at = i * STEP
      // The two strongest run on to the bottom, and the last comes in slowly, or its start shows as a line.
      const mask = `linear-gradient(transparent ${at}%, #000 ${at + STEP * (i < 7 ? 1 : 4)}%, #000 ${i < 6 ? `${at + 2 * STEP}%, transparent ${at + 3 * STEP}%` : '100%'})`
      return <div key={blur} style={{ backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, mask, WebkitMask: mask }} />
    })}
  </div>
)
const STEP = 8 // % of the fade's height

/**
 * One line at the bottom of every page: copyright, links, then the three pages
 * (Eric's mockup). Below 1024px it is a bar at the top with the small logo.
 * Only the page you are on is black; a project is part of Work.
 */
export default function Nav() {
  const { pathname } = useLocation()
  const here = pathname.startsWith('/work/') ? '/work' : pathname
  const page = pathname === '/' ? 'index' : pathname === '/work' ? 'work' : here === '/work' ? 'project' : undefined
  return (
    <>
      <Fade page={page} />
      <header className="dock" data-page={page} ref={useInk()}>
        <Go to="/" className="logo" aria-label="Eric Sin, home"><img src="/v7/logo.svg" width={68} height={16} alt="" /></Go>
        <p className="legal">{['© 2026', 'Eric Sin', '— Selected', 'Works'].map(w => <Fragment key={w}><span>{w}</span> </Fragment>)}</p>
        <Links />
        <nav className="pages" aria-label="Pages">
          {PAGES.map(([label, to]) => <Go key={to} to={to} aria-current={to === pathname ? 'page' : to === here || undefined}>{label}</Go>)}
        </nav>
      </header>
    </>
  )
}
