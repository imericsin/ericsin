import { Fragment, useEffect, useRef } from 'react'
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
