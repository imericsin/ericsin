import { Children, cloneElement, Fragment, isValidElement, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'

export const EMAIL = 'hello@ericsin.com'

const SOCIALS = [
  { label: 'YouTube', href: 'https://www.youtube.com/@ericysin' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/quickfox' },
  { label: 'Threads', href: 'https://www.threads.com/@imericsin' },
  { label: 'Instagram', href: 'https://www.instagram.com/imericsin' },
]

/** Featured first, each group newest-first (the hook already sorts by date). */
export function sortFeatured(cards: WorkCard[]) {
  return [...cards.filter(c => c.featured), ...cards.filter(c => !c.featured)]
}

/** "2024-2026" in the content reads "2024—2026" in the design. */
export const dates = (s: string) => s.replace(/(\d)\s*-\s*(\d)/g, '$1—$2')

export const Slash = () => (
  <img className="slash" src="/v7/slash.svg" width={7} height={16} alt="" />
)

export function Socials() {
  return (
    <p className="socials">
      {SOCIALS.map((s, i) => (
        <Fragment key={s.label}>
          {i > 0 && <Slash />}
          <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
        </Fragment>
      ))}
    </p>
  )
}

export function Footer() {
  return (
    <footer className="grid footer">
      <div className="at-copy"><Socials /></div>
    </footer>
  )
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Muted loop that only loads and plays while it is near the viewport. */
export function LoopVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reducedMotion()) el.play().catch(() => {})
      else el.pause()
    }, { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [src])
  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="metadata" />
}

export function Thumb({ card }: { card: WorkCard }) {
  return card.thumbType === 'video'
    ? <LoopVideo src={card.thumb} />
    : <img src={card.thumb} alt="" decoding="async" />
}

let heldUntil = 0
/** The closing menu covers a new page's first moments, so its text waits. */
export const holdReveals = () => { heldUntil = performance.now() + 110 }

/** Wraps each word for the mask; a no-break space holds two together. Links stay whole, to keep their underline. */
function words(node: ReactNode): ReactNode {
  return Children.map(node, child => {
    if (typeof child === 'string') {
      return child.split(/([ \n]+)/).map((w, i) => (w.trim() ? <span key={i} className="mask">{w}</span> : w))
    }
    if (!isValidElement<{ children?: ReactNode }>(child)) return child
    if (child.type !== 'span') return <span className="mask">{child}</span>
    return cloneElement(child, undefined, words(child.props.children))
  })
}

/** Text that rises out of a mask, line by line as it happens to be wrapped. */
export function Reveal({ as: Tag, className, delay = 0, children }: {
  as: 'h1' | 'p'; className?: string; delay?: number; children: ReactNode
}) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    const start = delay + Math.max(0, heldUntil - performance.now())
    let line = -1, top = -Infinity
    ref.current?.querySelectorAll<HTMLElement>('.mask').forEach(w => {
      if (w.offsetTop > top + 4) { line++; top = w.offsetTop }
      w.style.setProperty('--at', `${Math.round(start + line * 55)}ms`)
    })
    // Set once, on arrival: re-wrapping later must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <Tag ref={ref} className={className}>{words(children)}</Tag>
}
