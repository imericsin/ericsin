import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/* The motion language: typography reveals, images travel, navigation reveals
   and conceals, and the grid never moves. Durations and curves live in :root in
   v7.css; anything animated from here reads them, so there is one source. */

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
/** The build may rewrite 180ms as .18s, so both are read. */
export const ms = (name: string) => { const v = token(`--t-${name}`); return parseFloat(v) * (v.endsWith('ms') ? 1 : 1000) }
export const ease = (name: string) => token(`--ease-${name}`)

/** `covered` is true while the Directory hides the page, so the page can rest. */
export const stage = { covered: false }

/** Closes every dialog with no exit. ⌘K is pressed too often to animate. */
export function closeNow() {
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d => {
    d.toggleAttribute('data-instant', true)
    d.close()
  })
}

/* ── Where we have been ── */

let loaded = false
let last = '' // the page before this one, until App's effect below has run
const seen = new Set<string>()
export const cameFrom = () => last

/**
 * How much of an introduction a page gets, decided once as it mounts:
 * full the first time, brief when it is visited again, none on back/forward or
 * when the Directory's own exit is already the transition.
 */
export function useEntrance(returning = false) {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const [entrance] = useState(() => {
    if (!loaded) return 'full'
    if (returning || type === 'POP') return 'none'
    if (!seen.has(pathname)) return 'full'
    return document.querySelector('.menu[open]') ? 'none' : 'brief'
  })
  return entrance
}

/* ── Scroll memory ── */

const STORE = 'v7:scroll'
const places: Record<string, number> = (() => {
  try { return JSON.parse(sessionStorage.getItem(STORE) ?? '{}') } catch { return {} }
})()
/** Remembered for the life of the tab, so it survives a reload. */
export const place = (name: string) => places[name] ?? 0
export const remember = (name: string, at: number) => { places[name] = at }

/** New pages open at the top, or at the piece named by `state.at`; back, forward
    and reload return to where they were. */
export function useScrollMemory() {
  const { key, pathname, state } = useLocation()
  const type = useNavigationType()
  const at: string | undefined = state?.at

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(places)) } catch { /* private mode */ } }
    window.addEventListener('pagehide', save)
    return () => window.removeEventListener('pagehide', save)
  }, [])

  // Before paint, so a page is never seen at the last one's position.
  useLayoutEffect(() => {
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    const back = type === 'POP' && (loaded || entry?.type !== 'navigate')
    const where = () => {
      if (back) return place(key)
      const piece = at && document.querySelector(`[data-slug="${CSS.escape(at)}"]`)
      if (!piece) return 0
      // Where the page was left, if the piece can be seen from there.
      const { top, bottom } = piece.getBoundingClientRect(), y = window.scrollY, left = place(pathname)
      if (bottom + y > left && top + y < left + window.innerHeight * 0.9) return left
      return Math.round(top + y - parseFloat(getComputedStyle(piece).scrollMarginTop))
    }
    const target = where()
    window.scrollTo(0, target)

    const onScroll = () => { remember(key, window.scrollY); remember(pathname, window.scrollY) }
    remember(pathname, window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })

    // Content that is still loading may not be tall enough yet. Keep trying as
    // it grows, but never against someone who has started to scroll.
    let give = () => {}
    if (back && target > 0 && Math.abs(window.scrollY - target) > 1) {
      const events = ['wheel', 'touchstart', 'keydown', 'pointerdown']
      const watch = new ResizeObserver(() => {
        window.scrollTo(0, target)
        if (Math.abs(window.scrollY - target) <= 1) give()
      })
      const timer = setTimeout(() => give(), 3000)
      give = () => { watch.disconnect(); clearTimeout(timer); events.forEach(e => window.removeEventListener(e, give)) }
      watch.observe(document.body)
      events.forEach(e => window.addEventListener(e, give, { passive: true }))
    }
    return () => { window.removeEventListener('scroll', onScroll); give() }
  }, [key, type, at])

  // After the new page has mounted, so it could still ask where it came from.
  useEffect(() => { loaded = true; last = pathname; seen.add(pathname) }, [pathname])
}

/** Settles when no page change is being drawn, so heavy pictures can wait for it. */
let turning: Promise<unknown> = Promise.resolve()
export const setTurning = (until: Promise<unknown>) => { turning = until.catch(() => {}) }
export const settled = () => turning

/* ── Fog: how pages leave and images arrive ──
   A tall soft-edged mask (public/ui/fog.webp) slides past: clear at the top,
   solid at the bottom, with an uneven edge. Modelled on kei-inc.jp. */

let leaving: Animation | null = null

/** Dissolves the page, bottom to top, into the background. Resolves when it has all
    but gone, so the next page starts to appear in the tail of this one. */
export async function leave() {
  const main = document.querySelector('main')
  if (!main || document.querySelector('.menu[open]')) return // the menu already hides it
  if (!leaving) {
    const options = { duration: ms('leave'), easing: ease('lift'), fill: 'forwards' } as const
    if (reducedMotion()) leaving = main.animate({ opacity: [1, 0] }, options)
    else {
      // Sized to the window, not the page, and starting from where it is scrolled to.
      const top = window.scrollY, tall = window.innerHeight
      main.classList.add('leaving')
      leaving = main.animate({ maskPosition: [`0 0, 0 ${top - tall * 0.4}px`, `0 0, 0 ${top - tall * 3.2}px`] }, options)
    }
  }
  await new Promise(r => setTimeout(r, ms('leave') * 0.62))
}

/** The page is staying after all, or its replacement has arrived. */
export function unleave() {
  leaving?.cancel()
  leaving = null
  document.querySelector('main.leaving')?.classList.remove('leaving')
}

/** Images arrive one after another, never a whole row at once: across, then down. */
const queue: HTMLElement[] = []
let showing = false
const wait = (t: number) => new Promise<void>(r => setTimeout(r, t))

const arrivals = new IntersectionObserver(entries => {
  const place = new Map<Element, number>()
  for (const { isIntersecting, target, boundingClientRect: box } of entries) {
    if (!isIntersecting) continue
    arrivals.unobserve(target)
    place.set(target, box.top + box.left * 0.35) // uneven columns still read left to right
  }
  queue.push(...([...place.keys()] as HTMLElement[]).sort((a, b) => place.get(a)! - place.get(b)!))
  if (!showing) void show()
}, { rootMargin: '0px 0px -6% 0px' })

async function show() {
  showing = true
  for (let el = queue.shift(); el; el = queue.shift()) {
    const box = el.getBoundingClientRect()
    const seen = el.isConnected && box.bottom > 0 && box.top < window.innerHeight
    // A slow picture gives up its turn and comes in when it is ready.
    await Promise.race([arrive(el), wait(seen ? 300 : 0)])
    if (seen && !reducedMotion()) await wait(ms('stagger') * (queue.length > 6 || el.closest('[data-enter="brief"]') ? 0.5 : 1)) // quicker on repeat visits
  }
  showing = false
}

/** Waits for the picture, however long it takes, so it never appears half loaded. Over a
    still, the still is enough; a video on its own needs a frame, which some phones hold back. */
async function arrive(el: HTMLElement) {
  const still = el.querySelector<HTMLImageElement>('.hero__still')
  const imgs = still ? [still] : el.matches('img') ? [el as HTMLImageElement] : [...el.querySelectorAll('img')]
  const video = !imgs.length && el.querySelector('video')
  await Promise.all(imgs.map(img => img.complete || img.decode().catch(() => {})))
  if (video && !video.poster && video.readyState < 2) await Promise.race([new Promise(r => video.addEventListener('loadeddata', r, { once: true })), wait(2500)])
  el.onanimationend = e => { if (e.target === el) el.dataset.fog = 'done' }
  el.dataset.fog = 'in'
}

/** Shows a picture at once, without waiting its turn. */
export function ready(el: HTMLElement) {
  arrivals.unobserve(el)
  el.dataset.fog = 'done'
}

/** ref for anything with data-fog: it appears out of the fog, once, when scrolled to. */
export function fog(el: HTMLElement | null) {
  if (!el || el.dataset.fog) return
  if (el.closest<HTMLElement>('main')?.dataset.enter === 'none') { el.dataset.fog = 'done'; return }
  arrivals.observe(el)
  return () => arrivals.unobserve(el)
}
