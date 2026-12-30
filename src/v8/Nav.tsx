import { useLocation } from 'react-router-dom'
import Go from '../v7/Go'

const PAGES = [['Work', '/'], ['Archives', '/archives'], ['About', '/about']]

/** The three pages and the logo, always on screen. A project is part of Work. */
export default function Nav() {
  const { pathname } = useLocation()
  const here = pathname.startsWith('/work/') ? '/' : pathname
  return (
    <header className="bar">
      <nav className="pages" aria-label="Pages">
        {PAGES.map(([label, to]) => (
          <Go key={to} to={to} aria-current={to === pathname ? 'page' : to === here || undefined}>{label}</Go>
        ))}
      </nav>
      <Go to="/" className="logo" aria-label="Eric Sin, home"><img src="/v7/logo.svg" width={68} height={16} alt="" /></Go>
    </header>
  )
}
