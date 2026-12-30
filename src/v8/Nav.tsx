import { useLocation } from 'react-router-dom'
import Go from '../v7/Go'
import { Links } from './Copy'

export const PAGES = [['Index', '/'], ['Work', '/work'], ['Archives', '/archives']]

/**
 * One line at the bottom of every page: copyright, links, then the three pages
 * (Eric's mockup). Below 1024px it is a bar at the top with the small logo.
 * Only the page you are on is black; a project is part of Work.
 */
export default function Nav() {
  const { pathname } = useLocation()
  const here = pathname.startsWith('/work/') ? '/work' : pathname
  return (
    <header className="dock">
      <Go to="/" className="logo" aria-label="Eric Sin, home"><img src="/v7/logo.svg" width={68} height={16} alt="" /></Go>
      <p className="legal">© 2026 Eric Sin — Selected Works</p>
      <Links />
      <nav className="pages" aria-label="Pages">
        {PAGES.map(([label, to]) => <Go key={to} to={to} aria-current={to === pathname ? 'page' : to === here || undefined}>{label}</Go>)}
      </nav>
    </header>
  )
}
