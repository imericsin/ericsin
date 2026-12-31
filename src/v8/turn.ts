import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { setTurn } from '../v7/Go'
import { ready, reducedMotion } from '../v7/motion'
import { PAGES } from './Nav'

/* How pages change (Eric: "something a bit more interesting"). Index, Work and Archives lie side by
   side in the order of their links, so a page comes in from the side the dot moves to. A card opens
   into its case study: the frame grows from one picture to the other, and shrinks back on the way out.
   The browser's View Transitions draw it, styled in v8.css; without them, or with reduced motion,
   the page dissolves as before (`leave` in v7/motion.ts). */

let landed: (() => void) | null = null
/** Tells a turn that the next page is in place, scrolled and all. Goes after useScrollMemory. */
export function useLanding() {
  const { key } = useLocation()
  useLayoutEffect(() => { landed?.(); landed = null }, [key])
}

const slugOf = (path: string) => path.startsWith('/work/') ? decodeURIComponent(path.slice(6)) : ''
const side = (path: string) => PAGES.findIndex(([, to]) => to === (slugOf(path) ? '/work' : path))
const onScreen = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight }

/** The project's picture on whichever page this is, if it can be seen. */
function pictureOf(slug: string) {
  const el = slug && document.querySelector<HTMLElement>(`[data-slug="${CSS.escape(slug)}"] .cover, .study--project .hero`)
  return el && onScreen(el) ? el : null
}

let turns = 0
setTurn((from, to, commit) => {
  if (!document.startViewTransition || reducedMotion()) return false
  const mine = ++turns
  const root = document.documentElement
  const slug = slugOf(to) || slugOf(from)
  const across = side(to) - side(from)
  root.dataset.turn = across ? 'side' : 'open'
  root.style.setProperty('--dir', String(Math.sign(across)))
  let picture = across ? null : pictureOf(slug)
  if (picture) picture.style.viewTransitionName = 'picture'

  const turn = document.startViewTransition(async () => {
    const arrived = new Promise<void>(r => { landed = r })
    if (!commit()) return
    await Promise.race([arrived, new Promise(r => setTimeout(r, 1000))])
    if (picture) picture.style.viewTransitionName = ''
    // The turn is the entrance, so the page skips its own, and pictures already here are simply there.
    const main = document.querySelector('main')
    main?.setAttribute('data-turned', '')
    main?.querySelectorAll<HTMLElement>('[data-fog=""]').forEach(el => {
      const still = el.querySelector<HTMLImageElement>('.hero__still')
      const imgs = still ? [still] : [...el.querySelectorAll('img')]
      if (imgs.length && imgs.every(i => i.complete && i.naturalWidth) && onScreen(el)) ready(el)
    })
    picture = picture && pictureOf(slug)
    if (picture) picture.style.viewTransitionName = 'picture'
  })
  turn.ready.catch(() => {}) // overtaken by another, or the window is hidden: the page is simply there
  void turn.finished.catch(() => {}).then(() => {
    if (picture) picture.style.viewTransitionName = ''
    if (mine === turns) delete root.dataset.turn
  })
  return true
})
