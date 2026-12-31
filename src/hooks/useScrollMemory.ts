import { useCallback, useEffect, useRef } from 'react'

const GIVE_UP_MS = 3000

/**
 * Remembers where each history entry was scrolled to, so Back returns to the
 * same place. `restore` keeps trying while the page is still growing (images
 * and case studies load late), and stops as soon as the visitor scrolls.
 */
export function useScrollMemory() {
  const places = useRef(new Map<string, number>())
  const stop = useRef(() => {})

  useEffect(() => {
    // Ours while the app runs; the browser's own handling for a reload.
    const manual = () => { history.scrollRestoration = 'manual' }
    const auto = () => { history.scrollRestoration = 'auto' }
    manual()
    window.addEventListener('pageshow', manual)
    window.addEventListener('pagehide', auto)
    return () => {
      auto()
      stop.current()
      window.removeEventListener('pageshow', manual)
      window.removeEventListener('pagehide', auto)
    }
  }, [])

  const save = useCallback((key: string) => {
    stop.current()
    places.current.set(key, window.scrollY)
  }, [])

  const restore = useCallback((key: string | null) => {
    stop.current()
    const target = (key && places.current.get(key)) || 0
    window.scrollTo(0, target)
    if (!target) return

    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    // Not done on first arrival: images above can still load and push it away.
    const watch = new ResizeObserver(() => window.scrollTo(0, target))
    const timer = setTimeout(() => stop.current(), GIVE_UP_MS)
    stop.current = () => {
      watch.disconnect()
      clearTimeout(timer)
      events.forEach(e => window.removeEventListener(e, stop.current))
      stop.current = () => {}
    }
    const halt = stop.current
    events.forEach(e => window.addEventListener(e, halt, { passive: true, once: true }))
    watch.observe(document.body)
  }, [])

  return { save, restore }
}
