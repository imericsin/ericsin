import { Children, cloneElement, Fragment, isValidElement, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import type { AssetFile } from '../types/work'
import sizes from './media.json'
import { reducedMotion } from './motion'

export const EMAIL = 'hello@ericsin.com'

export const SOCIALS = [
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
  <img className="slash" src="/ui/slash.svg" width={7} height={16} alt="" />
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

/** Width and height of a file, so its box is right before it loads. */
export const sizeOf = (src: string) => {
  const [width, height] = (sizes as Record<string, number[]>)[src] ?? []
  return { width, height }
}

/** The file a case study opens with, known before its layout has loaded. */
export function heroOf(slug: string): AssetFile | undefined {
  const src = Object.keys(sizes).find(f => f.startsWith(`/work/${slug}/assets/01_`))
  return src ? { src, kind: /\.(mp4|webm|mov)$/i.test(src) ? 'Video' : 'Image' } as AssetFile : undefined
}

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
  return <video ref={ref} className={className} src={src} poster={poster} {...sizeOf(decodeURI(src))} muted loop playsInline preload="metadata" />
}

/** A video sits on a still of its first frame: whenever the browser has no
    frame to show, the still does, never a blank box. */
export function Thumb({ card }: { card: WorkCard }) {
  if (card.thumbType === 'image') return <img src={card.thumb} alt="" decoding="async" />
  return (
    <>
      <img src={`/ui/posters/${encodeURIComponent(card.slug)}-thumb.webp`} alt="" />
      <LoopVideo src={card.thumb} />
    </>
  )
}

/** Wraps each word for the mask; a no-break space holds two together, and a line may break after a dash. Links stay whole, to keep their underline. */
function words(node: ReactNode): ReactNode {
  return Children.map(node, child => {
    if (typeof child === 'string') {
      return child.split(/([ \n]+|(?<=[a-z]—))/).map((w, i) => (w.trim() ? <span key={i} className="mask">{w}</span> : w))
    }
    if (!isValidElement<{ children?: ReactNode }>(child)) return child
    if (child.type !== 'span') return <span className="mask">{child}</span>
    return cloneElement(child, undefined, words(child.props.children))
  })
}

const STEP = 70 // ms between lines

/** Text that rises out of a mask, line by line as it happens to be wrapped.
    However many lines there are, the last starts within `spread` of the first. */
export function Reveal({ as: Tag, className, delay = 0, spread = 210, children }: {
  as: 'h1' | 'p'; className?: string; delay?: number; spread?: number; children: ReactNode
}) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    let line = -1, top = -Infinity
    const marks = [...ref.current!.querySelectorAll<HTMLElement>('.mask')].map(el => {
      if (el.offsetTop > top + 4) { line++; top = el.offsetTop }
      return { el, line }
    })
    const step = Math.min(STEP, spread / Math.max(1, line))
    marks.forEach(m => m.el.style.setProperty('--at', `${Math.round(delay + m.line * step)}ms`))
    // Set once, on arrival: re-wrapping later must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <Tag ref={ref} className={className}>{words(children)}</Tag>
}
