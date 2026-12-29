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

/** New pages open at the top; back, forward and reload return to where they were. */
export function useScrollMemory() {
  const { key, pathname } = useLocation()
  const type = useNavigationType()

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(places)) } catch { /* private mode */ } }
    window.addEventListener('pagehide', save)
    return () => window.removeEventListener('pagehide', save)
  }, [])

  // Before paint, so a page is never seen at the last one's position.
  useLayoutEffect(() => {
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    const target = type === 'POP' && (loaded || entry?.type !== 'navigate') ? place(key) : 0
    window.scrollTo(0, target)

    const onScroll = () => remember(key, window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })

    // Content that is still loading may not be tall enough yet. Keep trying as
    // it grows, but never against someone who has started to scroll.
    let give = () => {}
    if (target > 0 && Math.abs(window.scrollY - target) > 1) {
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
  }, [key, type])

  // After the new page has mounted, so it could still ask where it came from.
  useEffect(() => { loaded = true; last = pathname; seen.add(pathname) }, [pathname])
}

/* ── A thumbnail on its way to being a hero ── */

let carried: { slug: string; box: DOMRect; picture: HTMLElement; at: number } | null = null

/** Called as a card is left: remembers where its picture was, as it looked. */
export function carry(slug: string, media: HTMLElement) {
  const video = media.querySelector('video')
  let picture: HTMLElement | undefined
  if (video && video.readyState >= 2) {
    const still = document.createElement('canvas')
    still.width = media.offsetWidth * 2
    still.height = Math.round((still.width * video.videoHeight) / video.videoWidth)
    still.getContext('2d')?.drawImage(video, 0, 0, still.width, still.height)
    picture = still
  } else {
    picture = media.querySelector('img')?.cloneNode() as HTMLElement | undefined
  }
  if (picture) carried = { slug, box: media.getBoundingClientRect(), picture, at: performance.now() }
}

/** The picture for this case study, unless it was picked up too long ago. */
export const pickUp = (slug: string) => (carried?.slug === slug && performance.now() - carried.at < 1500 ? carried : null)
