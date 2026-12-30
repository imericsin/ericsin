import { useLocation } from 'react-router-dom'
import Go from '../v7/Go'

const PAGES = [['Work', '/'], ['Archives', '/archives'], ['About', '/about']]

/**
 * The large logo and the three pages as numbered rows, always on screen; below
 * 1024px, a top bar with the small logo instead (Eric's mockup). On Home every row is black. Anywhere else only the
 * page you are on stays black; a project is part of Work.
 */
export default function Nav() {
  const { pathname } = useLocation()
  const here = pathname.startsWith('/work/') ? '/' : pathname
  return (
    <header className="bar">
      <Go to="/" className="mark" aria-label="Eric Sin, home"><img src="/v7/logo.svg" width={68} height={16} alt="" /></Go>
      <nav className="pages" aria-label="Pages" data-in={pathname !== '/' || undefined}>
        {PAGES.map(([label, to], i) => (
          <Go key={to} to={to} aria-current={to === pathname ? 'page' : to === here || undefined}>
            <span className="pages__n" aria-hidden>0{i + 1}</span>
            <span>{label}</span>
            <img src="/v7/arrow.svg" width={11} height={11} alt="" />
          </Go>
        ))}
      </nav>
      <Go to="/" className="logo" aria-label="Eric Sin, home"><img src="/v7/logo.svg" width={68} height={16} alt="" /></Go>
    </header>
  )
}
