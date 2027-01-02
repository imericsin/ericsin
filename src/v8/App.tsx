import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useWorkIndex } from '../hooks/useWorkIndex'
import { prepare, prepareAll } from '../v7/content'
import { stay, useGo } from '../v7/Go'
import { closeNow, useScrollMemory } from '../v7/motion'
import Archives from './Archives'
import Index from './Index'
import Nav, { projectAt } from './Nav'
import { ordered } from './projects'
import Study from './Study'
import { useLanding } from './turn'
import Work from './Work'

// ⌘K and its chat are fetched once the page has settled, so they never hold it up.
const loadPalette = () => import('./Palette')
const Palette = lazy(() => loadPalette().catch(() => ({ default: () => <></> }))) // offline, ⌘K does nothing

const canonical = document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }))

const TITLES: Record<string, string> = { '/': 'Eric Sin — Selected Works', '/work': 'Work — Eric Sin', '/archives': 'Archives — Eric Sin' }

export default function App() {
  const { pathname, key } = useLocation()
  const all = useWorkIndex({ featuredOnly: false })
  const cards = useMemo(() => ordered(all), [all])
  const [palette, setPalette] = useState(false)
  const [asked, setAsked] = useState(false) // stays mounted after that, to keep the chat
  const go = useGo()

  useScrollMemory()
  useLanding()
  useEffect(() => {
    if (TITLES[pathname]) document.title = TITLES[pathname]
    canonical.href = `https://ericsin.com${pathname}` // also reached at www. and vercel.app
    return stay
  }, [pathname, key])
  useEffect(() => {
    const t = setTimeout(() => { loadPalette().catch(() => {}) }, 2000)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => { void prepare('/archives') }, [])
  // The first of Work's pictures, so they are there when the page turns to them.
  useEffect(() => {
    if (pathname !== '/work') cards.slice(0, 6).forEach(c => { new Image().src = c.thumbType === 'image' ? c.thumb : `/ui/posters/${encodeURIComponent(c.slug)}-thumb.webp` })
  }, [cards])
  useEffect(() => (pathname === '/work' ? prepareAll(cards.map(c => c.slug)) : undefined), [pathname, cards])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      closeNow()
      setAsked(true)
      setPalette(o => !o)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Esc goes one step up, from a project to Work and from there or Archives to Index, unless something open
  // is there to be closed first. A second press counts from where the first is still going.
  const aim = useRef(pathname)
  useEffect(() => { aim.current = pathname }, [pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      if (aim.current === '/' || document.fullscreenElement || document.querySelector('dialog[open], [role="dialog"]')) return
      const at = projectAt(aim.current)
      aim.current = at ? '/work' : '/'
      void go(aim.current, at ? { at } : undefined)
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
      {asked && <Suspense><Palette open={palette} onOpenChange={setPalette} cards={all} /></Suspense>}
    </>
  )
}
