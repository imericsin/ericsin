import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import CommandPalette from '../components/CommandPalette'
import { usePageContext } from '../hooks/usePageContext'
import { useWorkIndex } from '../hooks/useWorkIndex'
import Directory from './Directory'
import Gradient from './Gradient'
import { stay } from './Go'
import { prepare } from './content'
import { closeNow, useScrollMemory } from './motion'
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
  const { pathname, key } = useLocation()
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
      closeNow()
      setPaletteOpen(o => !o)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useScrollMemory()

  useEffect(() => {
    if (TITLES[pathname]) document.title = TITLES[pathname]
    // Back or forward beats a link that is still waiting for its page.
    return stay
  }, [pathname, key])

  // The archive list is one small file. Having it early means the page opens whole.
  useEffect(() => { void prepare('/archives') }, [])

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
