import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Go, { useHeading } from '../v7/Go'
import { Links } from './Copy'

/** The project a page is about, so Work can open at it. */
export const projectAt = (path: string) => path.startsWith('/work/') ? decodeURIComponent(path.slice(6)) : ''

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

/** Puts the dot under the middle of the current page's name. It springs there when the page changes, and
    just goes there when the words themselves move (first load, fonts, a resize). */
function useDot(here: string) {
  const nav = useRef<HTMLElement>(null)
  const place = (spring: boolean) => {
    const dot = nav.current?.querySelector<HTMLElement>('.pages__dot')
    const link = nav.current?.querySelector('[aria-current]')
    if (!nav.current || !dot) return
    dot.hidden = !link
    if (!link) return
    if (!spring) dot.style.transition = 'none'
    const { left, width } = link.getBoundingClientRect()
    dot.style.transform = `translateX(${left + width / 2 - nav.current.getBoundingClientRect().left}px)`
    if (!spring) { void dot.offsetWidth; dot.style.transition = '' }
  }
  useLayoutEffect(() => place(true), [here])
  useLayoutEffect(() => {
    place(false)
    const watch = new ResizeObserver(() => place(false))
    if (nav.current) watch.observe(nav.current)
    return () => watch.disconnect()
  }, [])
  return nav
}

/**
 * One line at the bottom of every page: copyright, links, then the three pages
 * (Eric's mockup). Below 1024px it is a bar at the top with the small logo.
 * Only the page you are on is black; a project is part of Work.
 */
export default function Nav() {
  const { pathname } = useLocation()
  const heading = useHeading()
  const here = heading.startsWith('/work/') ? '/work' : heading
  const page = pathname === '/' ? 'index' : pathname === '/work' ? 'work' : pathname.startsWith('/work/') ? 'project' : undefined
  const at = projectAt(pathname)
  const nav = useDot(here)
  return (
    <>
      <Fade page={page} />
      <header className="dock" data-page={page}>
        <Go to="/" className="logo" aria-label="Eric Sin, home"><img src="/v8/logo.svg" width={692} height={165} alt="" /></Go>
        <p className="legal">© 2026 Eric Sin — Selected Works</p>
        <Links />
        <nav ref={nav} className="pages" aria-label="Pages">
          {PAGES.map(([label, to]) => <Go key={to} to={to} state={at && to === '/work' ? { at } : undefined} aria-current={to === heading ? 'page' : to === here || undefined}>{label}</Go>)}
          <span className="pages__dot" aria-hidden />
        </nav>
      </header>
    </>
  )
}
