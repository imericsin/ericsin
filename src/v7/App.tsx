import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import CommandPalette from '../components/CommandPalette'
import { usePageContext } from '../hooks/usePageContext'
import { useWorkIndex } from '../hooks/useWorkIndex'
import Directory from './Directory'
import Gradient from './Gradient'
import { routeCommitted, warmUp } from './ripple'
import { sortFeatured } from './shared'
import Home from './pages/Home'
import Work from './pages/Work'
import CaseStudy from './pages/CaseStudy'
import Archives from './pages/Archives'
import About from './pages/About'

const TITLES: Record<string, string> = {
  '/': 'Eric Sin — Selected Works',
  '/work': 'Work — Eric Sin',
  '/archives': 'Archives — Eric Sin',
  '/about': 'About — Eric Sin',
}

/** Which slice of the shared background gradient a route sits on. */
function backdropFor(pathname: string) {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/work/')) return 'study'
  return pathname.slice(1)
}

export default function App() {
  const { pathname } = useLocation()
  const navType = useNavigationType()
  const cards = sortFeatured(useWorkIndex({ featuredOnly: false }))
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [paletteMode, setPaletteMode] = useState<'search' | 'chat'>('search')
  const pageContext = usePageContext(cards, null)

  const openChat = useCallback(() => {
    setPaletteMode('chat')
    setPaletteOpen(true)
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      // Native dialogs sit in the top layer, above the palette.
      document.querySelectorAll('dialog[open]').forEach(d => (d as HTMLDialogElement).close())
      setPaletteOpen(o => !o)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const id = setTimeout(warmUp, 600)
    return () => clearTimeout(id)
  }, [])

  // Before paint, so the ripple reveals the new page already at its top.
  useLayoutEffect(() => {
    if (navType !== 'POP') window.scrollTo(0, 0)
    if (TITLES[pathname]) document.title = TITLES[pathname]
    routeCommitted()
  }, [pathname, navType])

  return (
    <>
      <div className="backdrop" data-page={backdropFor(pathname)} aria-hidden><Gradient /></div>
      <Directory cards={cards} onChat={openChat} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work cards={cards} />} />
        <Route path="/work/:slug" element={<CaseStudy key={pathname} cards={cards} />} />
        <Route path="/archives" element={<Archives />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        cards={cards}
        pageContext={pageContext}
        initialMode={paletteMode}
        onModeChange={setPaletteMode}
      />
    </>
  )
}
