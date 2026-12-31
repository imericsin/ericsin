import { useLocation } from 'react-router-dom'
import Go from '../v7/Go'
import { Links } from './Copy'

export const PAGES = [['Index', '/'], ['Work', '/work'], ['Archives', '/archives']]

/** What scrolls under the bottom line blurs more and more, under a faint white (Eric's ask).
    Every layer runs to the bottom, on top of the ones before it, so each adds only a little.
    They start slowly and overlap: a layer that starts fast, or ends, shows as a line. */
const Fade = ({ page }: { page?: string }) => (
  <div className="fade" data-page={page} aria-hidden>
    {[0.5, 1, 1.6, 2.5, 4, 6, 8.5, 12].map((blur, i) => {
      const mask = `linear-gradient(${ramp(i * 7, 44)})`
      return <div key={blur} style={{ backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, mask, WebkitMask: mask }} />
    })}
    <div className="fade__white" />
  </div>
)
/** Mask stops from clear to solid, easing at both ends, starting at `from`% and `over`% long. */
const ramp = (from: number, over: number) => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8
  return `rgb(0 0 0 / ${(t * t * (3 - 2 * t)).toFixed(3)}) ${(from + t * over).toFixed(1)}%`
}).join(', ')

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
      <header className="dock" data-page={page}>
        <Go to="/" className="logo" aria-label="Eric Sin, home"><img src="/v7/logo.svg" width={68} height={16} alt="" /></Go>
        <p className="legal">© 2026 Eric Sin — Selected Works</p>
        <Links />
        <nav className="pages" aria-label="Pages">
          {PAGES.map(([label, to]) => <Go key={to} to={to} aria-current={to === pathname ? 'page' : to === here || undefined}>{label}</Go>)}
        </nav>
      </header>
    </>
  )
}
