import { useEffect, type RefObject } from 'react'
import { reducedMotion } from './motion'

const FULL_SPEED = 3 // px per ms at which the effect tops out
const BOW = 0.016 // how far the top and bottom edges dip at full speed, of the image's height
const SPREAD = 10 // px the furthest card trails by
const R = 4 // the image's corner radius, as in .card__media

/* Scrolling pulls on the work cards: the top and bottom edges of each image
   bow inward a few pixels, corners pinned, and the gaps give slightly on the
   side being pulled in. Each card relaxes on its own spring. Barely there on
   purpose; Eric found a 5 degree lean with 36px of spread far too much.
   It only watches the scroll position; moving the strip is useStrip.ts. */
export function useSway(strip: RefObject<HTMLElement | null>, count: number) {
  useEffect(() => {
    const el = strip.current
    if (!el || !count || reducedMotion()) return

    let frame = 0, last = 0, pos = 0, speed = 0, still = 0
    let cards: { card: HTMLElement; media: HTMLElement; w: number; h: number; mid: number; x: number; v: number }[] = []

    // Everything is measured once, before anything is written.
    function start() {
      if (frame) return
      last = performance.now()
      pos = el!.scrollLeft
      speed = still = 0
      cards = [...el!.querySelectorAll<HTMLElement>('.card')].map(card => {
        const media = card.firstElementChild as HTMLElement
        const { width: w, height: h } = media.getBoundingClientRect() // fractions matter: a rounded clip shaves an edge
        return { card, media, w, h, mid: card.offsetLeft + card.offsetWidth / 2, x: 0, v: 0 }
      })
      frame = requestAnimationFrame(tick)
    }

    const rest = (c: (typeof cards)[number]) => { c.card.style.transform = c.media.style.clipPath = '' }

    function tick(now: number) {
      const dt = Math.min(40, Math.max(1, now - last))
      last = now
      const left = el!.scrollLeft, width = el!.clientWidth
      speed += ((left - pos) / dt - speed) * (1 - Math.exp(-dt / 50))
      pos = left
      const pull = Math.max(-1, Math.min(1, speed / FULL_SPEED))

      let moving = Math.abs(speed) > 0.01
      for (const c of cards) {
        const across = Math.max(0, Math.min(1, (c.mid - left) / width))
        const trail = pull < 0 ? 1 - across : across
        // Further from the pull means a looser spring. Stepped finely for stability.
        const k = 190 - 90 * trail, damp = 2 * Math.sqrt(k), h = dt / 4000
        for (let i = 0; i < 4; i++) {
          c.v += (k * (pull - c.x) - damp * c.v) * h
          c.x += c.v * h
        }
        if (Math.abs(c.x) > 0.002 || Math.abs(c.v) > 0.02) moving = true
        // Only cards in or near the window are worth painting.
        if (Math.abs(c.mid - left - width / 2) > width / 2 + c.w) { rest(c); continue }
        const lag = c.x * SPREAD * (c.x < 0 ? 1 - across : across)
        c.card.style.transform = `translateX(${lag.toFixed(2)}px)`
        // A quadratic curve reaches half way to its control point. The deepest
        // point sits a little behind the movement.
        const { w, h: tall } = c
        const dip = 2 * BOW * tall * Math.min(1, Math.abs(c.x)), at = (w * (0.5 + 0.12 * c.x)).toFixed(1)
        c.media.style.clipPath = `path("M0 ${R}Q0 0 ${R} 0Q${at} ${dip.toFixed(2)} ${w - R} 0Q${w} 0 ${w} ${R}V${tall - R}Q${w} ${tall} ${w - R} ${tall}Q${at} ${(tall - dip).toFixed(2)} ${R} ${tall}Q0 ${tall} 0 ${tall - R}Z")`
      }
      still = moving ? 0 : still + 1
      if (still < 4) { frame = requestAnimationFrame(tick); return }
      frame = 0
      cards.forEach(rest)
    }

    el.addEventListener('scroll', start, { passive: true })
    return () => { cancelAnimationFrame(frame); el.removeEventListener('scroll', start) }
  }, [strip, count])
}
