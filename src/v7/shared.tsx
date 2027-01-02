import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import copies from './copies.json'
import type { AssetFile } from '../types/work'
import sizes from './media.json'
import { reducedMotion } from './motion'

export const SOCIALS = [
  { label: 'YouTube', href: 'https://www.youtube.com/@ericysin' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/quickfox' },
  { label: 'Threads', href: 'https://www.threads.com/@imericsin' },
  { label: 'Instagram', href: 'https://www.instagram.com/imericsin' },
]

/** "2024-2026" in the content reads "2024—2026" in the design. */
export const dates = (s: string) => s.replace(/(\d)\s*-\s*(\d)/g, '$1—$2')

/** Width and height of a file, so its box is right before it loads. */
export const sizeOf = (src: string) => {
  const [width, height] = (sizes as Record<string, number[]>)[src] ?? []
  return { width, height }
}

/** The smaller copies of a case study image, widest last; see scripts/work-copies.mjs. */
const copiesIn = (src: string) => ((copies as Record<string, number[]>)[src] ?? [])
  .map(width => ({ width, url: encodeURI(`/ui${src.replace('/assets/', '/')}-${width}.webp`) }))
/** As a srcset, for the browser to choose from. */
export const copiesOf = (src: string) => copiesIn(src).map(c => `${c.url} ${c.width}w`).join(', ') || undefined
/** One that suits most screens, where there can be no srcset. */
export const copyOf = (src: string) => copiesIn(src).filter(c => c.width <= 2400).pop()?.url ?? src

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
