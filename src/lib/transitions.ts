/* Page transitions and image reveals.

   One setting, two styles:
     'kei'       pages dissolve bottom to top and images clear out of fog,
                 after kei-inc.jp
     'standard'  a short fade between pages and the original load-in

   To fall back for good, change STYLE to 'standard'. To compare on any build,
   add ?transitions=standard or ?transitions=kei to the address; the choice
   lasts until the tab is closed. */

type Style = 'kei' | 'standard'
const STYLE: Style = 'kei'

const KEY = 'transitions'
function resolve(): Style {
  const isStyle = (v: string | null): v is Style => v === 'kei' || v === 'standard'
  const asked = new URLSearchParams(window.location.search).get(KEY)
  try {
    if (isStyle(asked)) sessionStorage.setItem(KEY, asked)
    const stored = sessionStorage.getItem(KEY)
    if (isStyle(stored)) return stored
  } catch { /* private mode */ }
  return isStyle(asked) ? asked : STYLE
}

export const transitions = resolve()
const kei = transitions === 'kei'
// Every KEI rule in transitions.css hangs off this attribute.
document.documentElement.dataset.transitions = transitions

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const LEAVE_MS = 340
/** How long the old page gets before the next one replaces it. KEI's next page
    starts to appear in the tail of the last one. */
export const PAGE_EXIT_MS = kei ? 210 : 160

/** Dissolves the page into the background. Returns a way to call it off. */
export function leave(page: HTMLElement | null) {
  if (!kei || !page) return () => {}
  const options = { duration: LEAVE_MS, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', fill: 'forwards' } as const
  if (reducedMotion()) {
    const fade = page.animate({ opacity: [1, 0] }, options)
    return () => fade.cancel()
  }
  // Sized to the window, not the page, and starting from where it is scrolled to.
  const top = window.scrollY, tall = window.innerHeight
  page.classList.add('page-leaving')
  const dissolve = page.animate(
    { maskPosition: [`0 0, 0 ${top - tall * 0.4}px`, `0 0, 0 ${top - tall * 3.2}px`] },
    options
  )
  return () => { dissolve.cancel(); page.classList.remove('page-leaving') }
}

/* ── Images arriving ── */

const arrivals = kei
  ? new IntersectionObserver(entries => {
      for (const { isIntersecting, boundingClientRect, target } of entries) {
        // Already scrolled past counts too, or a fast scroll strands it unseen.
        if (!isIntersecting && !(boundingClientRect.height && boundingClientRect.bottom < 0)) continue
        arrivals!.unobserve(target)
        void arrive(target as HTMLElement)
      }
    }, { rootMargin: '0px 0px -6% 0px' })
  : null

/** Waits for the picture, so the fog clears onto it and not onto an empty box. */
async function arrive(el: HTMLElement) {
  const img = el.matches('img') ? (el as HTMLImageElement) : el.querySelector('img')
  if (img && !img.complete) await Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 1200))])
  el.addEventListener('animationend', function done(e) {
    if (e.target !== el) return
    el.removeEventListener('animationend', done)
    el.dataset.fog = 'done'
  })
  el.dataset.fog = 'in'
}

/**
 * ref for an image's wrapper: it clears out of fog once, when scrolled to.
 * Inside [data-enter="none"] it is simply there. Does nothing in 'standard'.
 */
export function fog(el: HTMLElement | null) {
  if (!el || !arrivals || el.dataset.fog) return
  if (el.closest<HTMLElement>('[data-enter]')?.dataset.enter === 'none') { el.dataset.fog = 'done'; return }
  el.dataset.fog = ''
  arrivals.observe(el)
  return () => {
    arrivals.unobserve(el)
    if (el.dataset.fog === '') delete el.dataset.fog
  }
}
