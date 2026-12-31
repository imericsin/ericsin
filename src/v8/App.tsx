import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import CommandPalette from '../components/CommandPalette'
import { usePageContext } from '../hooks/usePageContext'
import { useWorkIndex } from '../hooks/useWorkIndex'
import { prepare } from '../v7/content'
import { stay, useGo } from '../v7/Go'
import { closeNow, useScrollMemory } from '../v7/motion'
import Archives from './Archives'
import Index from './Index'
import Nav, { PAGES } from './Nav'
import { ordered } from './projects'
import Study from './Study'
import { useLanding } from './turn'
import Work from './Work'

const COMMANDS = PAGES.map(([label, to]) => ({ label, to }))
const TITLES: Record<string, string> = { '/': 'Eric Sin — Selected Works', '/work': 'Work — Eric Sin', '/archives': 'Archives — Eric Sin' }

export default function App() {
  const { pathname, key } = useLocation()
  const all = useWorkIndex({ featuredOnly: false })
  const cards = useMemo(() => ordered(all), [all])
  const [palette, setPalette] = useState(false)
  const [mode, setMode] = useState<'search' | 'chat'>('search')
  const context = usePageContext(all, null)
  const go = useGo()

  useScrollMemory()
  useLanding()
  useEffect(() => {
    if (TITLES[pathname]) document.title = TITLES[pathname]
    return stay
  }, [pathname, key])
  useEffect(() => { void prepare('/archives') }, [])
  // The first of Work's pictures, so they are there when the page turns to them.
  useEffect(() => {
    if (pathname !== '/work') cards.slice(0, 6).forEach(c => { new Image().src = c.thumbType === 'image' ? c.thumb : `/v7/posters/${encodeURIComponent(c.slug)}-thumb.webp` })
  }, [cards])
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

  // Esc on Work and Archives goes to Index, unless something open is there to be closed first.
  useEffect(() => {
    if (pathname !== '/work' && pathname !== '/archives') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      if (document.fullscreenElement || document.querySelector('dialog[open], [role="dialog"]')) return
      void go('/')
    }
    window.addEventListener('keydown', onKey, true) // before a dialog hears it and is gone
    return () => window.removeEventListener('keydown', onKey, true)
  })

  // Nav sits outside main, so page changes only dissolve the page.
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/work" element={<Work cards={cards} />} />
        <Route path="/work/:slug" element={<Study key={pathname} cards={cards} />} />
        <Route path="/archives" element={<Archives />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CommandPalette open={palette} onOpenChange={setPalette} cards={all} pageContext={context} initialMode={mode} onModeChange={setMode} pages={COMMANDS} />
    </>
  )
}
