import { useEffect, type RefObject } from 'react'
import { reducedMotion } from './motion'

const WHEEL = 70 // ms; how quickly the strip catches up with a mouse wheel or arrow key
const THROW = 325 // ms; how long a released drag coasts, about what touch does
const SLOP = 6 // px a press may wander and still be a click
const EDGE = 60 // px kept clear on the right when a card is brought into view

/** A clicky mouse wheel, which needs smoothing. Trackpads and free-spinning
    wheels send small steps that already carry their own momentum. */
function isNotched(e: WheelEvent) {
  const lines = e.deltaMode !== 0 // read before deltaY, or Firefox converts it
  const step = Math.abs(e.deltaY)
  const legacy = Math.abs((e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0)
  // Trackpads report exactly 3 of the old units per pixel; mice, 120 per notch.
  return lines || (legacy ? legacy % 120 === 0 && legacy !== step * 3 : step >= 50)
}

/* Input for the work strip. Touch and sideways trackpad scrolling are the
   browser's own. This adds what it lacks: up/down wheel, dragging with a mouse,
   and arrow keys. Nothing snaps. */
export function useStrip(strip: RefObject<HTMLElement | null>, count: number) {
  useEffect(() => {
    const el = strip.current
    if (!el || !count) return
    const plain = reducedMotion()

    // One glide: the strip closes on `to`, and can be redirected at any time.
    let frame = 0, last = 0, at = 0, to = 0, tau = WHEEL
    const end = () => el.scrollWidth - el.clientWidth
    const inside = (x: number) => Math.max(0, Math.min(end(), x))
    const stop = () => { cancelAnimationFrame(frame); frame = 0 }
    function tick(now: number) {
      const dt = Math.min(40, Math.max(1, now - last))
      last = now
      at += (to - at) * (1 - Math.exp(-dt / tau))
      const done = Math.abs(to - at) < 0.5
      if (done) at = to
      el!.scrollLeft = at
      frame = done ? 0 : requestAnimationFrame(tick)
    }
    function glide(target: number, time: number) {
      to = inside(target)
      tau = time
      if (plain) { el!.scrollLeft = to; return }
      if (frame) return
      at = el!.scrollLeft
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    // The desktop page has no vertical scroll of its own, so up/down moves the
    // strip. Once the strip runs out, the event is left alone.
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || !(e.target instanceof Node) || !el!.closest('main')!.contains(e.target)) return
      const notched = isNotched(e)
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return stop()
      if (document.documentElement.scrollHeight > window.innerHeight + 1) return
      const step = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      // Turning round starts from here, not from where the strip was headed.
      const from = frame && Math.sign(to - at) === Math.sign(step) ? to : el!.scrollLeft
      if (inside(from + step) === from) return
      e.preventDefault()
      if (notched) return glide(from + step, WHEEL)
      stop()
      // scrollLeft can round, which would swallow a slow trackpad's small steps.
      at = inside((Math.abs(at - el!.scrollLeft) < 1 ? at : el!.scrollLeft) + step)
      el!.scrollLeft = at
    }

    function onKey(e: KeyboardEvent) {
      const way = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }[e.key]
      if (!way || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || end() <= 0) return
      if ((e.target as HTMLElement).closest('input, textarea, [role="dialog"], dialog')) return
      e.preventDefault()
      const from = frame ? to : el!.scrollLeft
      const cards = [...el!.querySelectorAll<HTMLElement>('.card')]
      const current = cards.indexOf(document.activeElement as HTMLElement)
      // With a card focused, arrows walk the cards; otherwise they move the strip.
      if (current < 0) return glide(from + way * (cards[1].offsetLeft - cards[0].offsetLeft), WHEEL)
      const card = cards[Math.max(0, Math.min(cards.length - 1, current + way))]
      card.focus({ preventScroll: true }) // onFocus brings it into view
    }

    // Tab and arrows alike: a focused card is shown whole, moving no further than that takes.
    function onFocus(e: FocusEvent) {
      const card = e.target as HTMLElement
      if (!card.matches('.card:focus-visible') || end() <= 0) return
      const from = frame ? to : el!.scrollLeft
      const left = card.offsetLeft - parseFloat(getComputedStyle(el!).scrollPaddingLeft)
      const right = card.offsetLeft + card.offsetWidth + EDGE - el!.clientWidth
      glide(from > left ? left : Math.max(from, right), WHEEL)
    }

    // Dragging, for a mouse. Touch already does this natively.
    let press: { id: number; x: number; from: number; dragging: boolean } | null = null
    let trail: { x: number; t: number }[] = []
    let swallow = false // the click that follows a drag must not open a project
    function onDown(e: PointerEvent) {
      swallow = false
      if (e.pointerType === 'touch') return stop()
      if (e.pointerType !== 'mouse' || e.button !== 0 || end() <= 0) return
      // Catching a moving strip stops it, and is not a click either.
      if (frame && Math.abs(to - at) > SLOP) swallow = true
      stop()
      press = { id: e.pointerId, x: e.clientX, from: el!.scrollLeft, dragging: false }
      trail = []
    }
    function onMove(e: PointerEvent) {
      if (!press || e.pointerId !== press.id) return
      if (!e.buttons) return onUp(e)
      if (!press.dragging) {
        if (Math.abs(e.clientX - press.x) < SLOP) return
        press.dragging = swallow = true
        press.x = e.clientX // so it starts without a jump
        el!.setPointerCapture(e.pointerId)
        el!.dataset.dragging = ''
      }
      el!.scrollLeft = inside(press.from - (e.clientX - press.x))
      trail = [...trail.filter(p => e.timeStamp - p.t < 80), { x: e.clientX, t: e.timeStamp }]
    }
    function onUp(e: PointerEvent) {
      if (!press || e.pointerId !== press.id) return
      const { dragging } = press
      press = null
      if (!dragging) return
      delete el!.dataset.dragging
      const [first] = trail, final = trail[trail.length - 1]
      const speed = first && final.t > first.t && e.timeStamp - final.t < 60 ? (final.x - first.x) / (final.t - first.t) : 0
      if (!plain && e.type === 'pointerup' && Math.abs(speed) > 0.05) {
        // A flick carries at most one window's width, so it never skips cards unseen.
        const coast = Math.max(-el!.clientWidth, Math.min(el!.clientWidth, speed * THROW))
        glide(el!.scrollLeft - coast, THROW)
      }
    }
    function onClick(e: MouseEvent) {
      if (!swallow || e.detail === 0) return // 0 is the keyboard
      swallow = false
      e.preventDefault()
      e.stopPropagation()
    }
    const onDragStart = (e: Event) => e.preventDefault()

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('focusin', onFocus)
    el.addEventListener('click', onClick, { capture: true })
    el.addEventListener('dragstart', onDragStart)
    return () => {
      stop()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('focusin', onFocus)
      el.removeEventListener('click', onClick, { capture: true })
      el.removeEventListener('dragstart', onDragStart)
    }
  }, [strip, count])
}
