import { useEffect, type RefObject } from 'react'
import { reducedMotion } from './shared'

const FULL_SPEED = 3 // px per ms at which the effect tops out
const TILT = 5 // degrees
const SPREAD = 36 // px the furthest card trails by

/* The work cards hang from their top edge. Scrolling drags them: images lean
   behind the movement, gaps open up on the side that is being pulled in, and
   each card settles on its own spring, so they come to rest one after another. */
export function useSway(strip: RefObject<HTMLElement | null>, count: number) {
  useEffect(() => {
    const el = strip.current
    if (!el || !count) return
    const plain = reducedMotion()

    let frame = 0, last = 0, pos = 0, speed = 0, still = 0
    let glide: number | null = null // where the wheel has asked the strip to go
    let at = 0
    let cards: { card: HTMLElement; media: HTMLElement; mid: number; x: number; v: number }[] = []

    function start() {
      if (frame) return
      last = performance.now()
      pos = el!.scrollLeft
      speed = still = 0
      cards = [...el!.querySelectorAll<HTMLElement>('.card')].map(card => ({
        card, media: card.firstElementChild as HTMLElement, mid: card.offsetLeft + card.offsetWidth / 2, x: 0, v: 0,
      }))
      frame = requestAnimationFrame(tick)
    }

    function tick(now: number) {
      const dt = Math.min(40, Math.max(1, now - last))
      last = now
      if (glide !== null) {
        at += (glide - at) * (1 - Math.exp(-dt / 70))
        if (Math.abs(glide - at) < 0.5) { at = glide; glide = null }
        el!.scrollLeft = at
      }
      const left = el!.scrollLeft, width = el!.clientWidth
      speed += ((left - pos) / dt - speed) * (1 - Math.exp(-dt / 50))
      pos = left
      const pull = Math.max(-1, Math.min(1, speed / FULL_SPEED))

      let moving = glide !== null || Math.abs(speed) > 0.01
      for (const c of cards) {
        const across = Math.max(0, Math.min(1, (c.mid - left) / width))
        const trail = pull < 0 ? 1 - across : across
        // Further from the pull means a looser spring. Stepped finely for stability.
        const k = 190 - 90 * trail, damp = 1.5 * Math.sqrt(k), h = dt / 4000
        for (let i = 0; i < 4; i++) {
          c.v += (k * (pull - c.x) - damp * c.v) * h
          c.x += c.v * h
        }
        if (Math.abs(c.x) > 0.002 || Math.abs(c.v) > 0.02) moving = true
        const lag = c.x * SPREAD * (c.x < 0 ? 1 - across : across)
        c.card.style.transform = `translateX(${lag.toFixed(2)}px)`
        c.media.style.transform = `skewX(${(c.x * TILT).toFixed(3)}deg)`
      }
      still = moving ? 0 : still + 1
      if (still < 4) { frame = requestAnimationFrame(tick); return }
      frame = 0
      for (const c of cards) c.card.style.transform = c.media.style.transform = ''
    }

    // The desktop page has no vertical scroll of its own, so an ordinary mouse
    // wheel moves the strip, gliding between notches. Once the strip runs out,
    // the event is left alone. Sideways trackpad scrolling stays native.
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { glide = null; return }
      if (document.documentElement.scrollHeight > window.innerHeight + 1) return
      const from = glide ?? el!.scrollLeft
      const to = Math.max(0, Math.min(el!.scrollWidth - el!.clientWidth, from + e.deltaY * (e.deltaMode === 1 ? 16 : 1)))
      if (to === from) return
      e.preventDefault()
      if (plain) { el!.scrollLeft = to; return }
      if (glide === null) at = from
      glide = to
      start()
    }

    if (!plain) el.addEventListener('scroll', start, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('scroll', start)
      window.removeEventListener('wheel', onWheel)
    }
  }, [strip, count])
}
