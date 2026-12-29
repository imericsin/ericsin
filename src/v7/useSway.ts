import { useEffect, type RefObject } from 'react'
import { reducedMotion } from './shared'

const FULL_SPEED = 3 // px per ms at which the effect tops out
const BOW = 0.016 // how far the top and bottom edges dip at full speed, of the image's height
const SPREAD = 10 // px the furthest card trails by

/* Scrolling pulls on the work cards: the top and bottom edges of each image
   bow inward a few pixels, corners pinned, and the gaps give slightly on the
   side being pulled in. Each card relaxes on its own spring. Barely there on
   purpose; Eric found a 5 degree lean with 36px of spread far too much. */
export function useSway(strip: RefObject<HTMLElement | null>, count: number) {
  useEffect(() => {
    const el = strip.current
    if (!el || !count) return
    const plain = reducedMotion()

    let frame = 0, last = 0, pos = 0, speed = 0, still = 0
    let glide: number | null = null // where the wheel has asked the strip to go
    let at = 0
    let cards: { card: HTMLElement; media: HTMLElement; w: number; h: number; mid: number; x: number; v: number }[] = []

    function start() {
      if (frame) return
      last = performance.now()
      pos = el!.scrollLeft
      speed = still = 0
      cards = [...el!.querySelectorAll<HTMLElement>('.card')].map(card => ({ card, media: card.firstElementChild as HTMLElement })).map(({ card, media }) => ({
        card, media, w: media.offsetWidth, h: media.offsetHeight, mid: card.offsetLeft + card.offsetWidth / 2, x: 0, v: 0,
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
        const k = 190 - 90 * trail, damp = 2 * Math.sqrt(k), h = dt / 4000
        for (let i = 0; i < 4; i++) {
          c.v += (k * (pull - c.x) - damp * c.v) * h
          c.x += c.v * h
        }
        if (Math.abs(c.x) > 0.002 || Math.abs(c.v) > 0.02) moving = true
        const lag = c.x * SPREAD * (c.x < 0 ? 1 - across : across)
        c.card.style.transform = `translateX(${lag.toFixed(2)}px)`
        // A quadratic curve reaches half way to its control point. The deepest
        // point sits a little behind the movement.
        const dip = (2 * BOW * c.h * Math.min(1, Math.abs(c.x))).toFixed(2)
        const at = (c.w * (0.5 + 0.12 * c.x)).toFixed(1)
        c.media.style.clipPath = `path("M0 0Q${at} ${dip} ${c.w} 0V${c.h}Q${at} ${(c.h - Number(dip)).toFixed(2)} 0 ${c.h}Z")`
      }
      still = moving ? 0 : still + 1
      if (still < 4) { frame = requestAnimationFrame(tick); return }
      frame = 0
      for (const c of cards) c.card.style.transform = c.media.style.clipPath = ''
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
