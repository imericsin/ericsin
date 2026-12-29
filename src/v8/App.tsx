import { useEffect, useMemo, useState } from 'react'
import { matchPath, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import CommandPalette from '../components/CommandPalette'
import { usePageContext } from '../hooks/usePageContext'
import { useWorkIndex } from '../hooks/useWorkIndex'
import { prepare } from '../v7/content'
import Directory from '../v7/Directory'
import { stay } from '../v7/Go'
import { closeNow, useScrollMemory } from '../v7/motion'
import About from './About'
import Archives from './Archives'
import { AboutCopy, ArchivesCopy, Bio, Links, Overview } from './Copy'
import Home from './Home'
import Index from './Index'
import { ordered } from './projects'
import Study from './Study'
import { useStudy } from './useStudy'

const PAGES = [
  { label: 'Work', to: '/' },
  { label: 'Archives', to: '/archives' },
  { label: 'About', to: '/about' },
]
const TITLES: Record<string, string> = { '/': 'Eric Sin — Selected Works', '/archives': 'Archives — Eric Sin', '/about': 'About — Eric Sin' }

export default function App() {
  const { pathname, key } = useLocation()
  const all = useWorkIndex({ featuredOnly: false })
  const cards = useMemo(() => ordered(all), [all])
  const [palette, setPalette] = useState(false)
  const [mode, setMode] = useState<'search' | 'chat'>('search')
  const [scrolled, setScrolled] = useState('')
  const context = usePageContext(all, null)
  const slug = matchPath('/work/:slug', decodeURIComponent(pathname))?.params.slug
  const active = slug ?? (pathname === '/' ? scrolled || cards[0]?.slug : pathname.slice(1))
  const study = useStudy(slug ?? '')

  useScrollMemory()
  useEffect(() => {
    if (TITLES[pathname]) document.title = TITLES[pathname]
    return stay
  }, [pathname, key])
  useEffect(() => { void prepare('/archives') }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      closeNow()
      setPalette(o => !o)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // The left side sits outside main, so page changes only dissolve the work.
  return (
    <>
      <Directory cards={cards} pages={PAGES} glow={false} />
      <aside className="side">
        <div className="side__copy" key={pathname} data-long={slug && ''}>
          {slug ? study && <Overview study={study} /> : pathname === '/about' ? <AboutCopy /> : pathname === '/archives' ? <ArchivesCopy /> : <Bio />}
        </div>
        <Index cards={cards} active={active} />
        <Links />
      </aside>
      <Routes>
        <Route path="/" element={<Home cards={cards} onActive={setScrolled} />} />
        <Route path="/work/:slug" element={<Study key={pathname} cards={cards} />} />
        <Route path="/archives" element={<Archives />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CommandPalette open={palette} onOpenChange={setPalette} cards={all} pageContext={context} initialMode={mode} onModeChange={setMode} />
    </>
  )
}
