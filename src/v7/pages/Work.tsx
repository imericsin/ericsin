import { useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigationType } from 'react-router-dom'
import type { WorkCard } from '../../hooks/useWorkIndex'
import { RippleLink } from '../ripple'
import { dates, EMAIL, Footer, Slash, Thumb } from '../shared'

// Where the strip was left, so Back from a case study returns to that card.
let lastScroll = 0

export default function Work({ cards }: { cards: WorkCard[] }) {
  const strip = useRef<HTMLDivElement>(null)
  const navType = useNavigationType()
  const ready = cards.length > 0

  useLayoutEffect(() => {
    if (ready && navType === 'POP' && strip.current) strip.current.scrollLeft = lastScroll
  }, [ready, navType])

  // The desktop page has no vertical scroll of its own, so an ordinary mouse
  // wheel moves the strip. Once the strip runs out, the event is left alone.
  useEffect(() => {
    const el = strip.current
    if (!el) return
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (document.documentElement.scrollHeight > window.innerHeight + 1) return
      const max = el!.scrollWidth - el!.clientWidth
      const next = Math.max(0, Math.min(max, el!.scrollLeft + e.deltaY * (e.deltaMode === 1 ? 16 : 1)))
      if (next === el!.scrollLeft) return
      e.preventDefault()
      el!.scrollLeft = next
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <main className="work">
      <header className="grid enter">
        <h1 className="display at-main">Work</h1>
        <p className="copy at-copy page-copy">
          I’ve gotten to work across the industry over the past 15+ years. These are some small snapshots of my work. If you’re interested in working together, <a className="link" href={`mailto:${EMAIL}`}>contact me</a>.
        </p>
      </header>
      <div className="strip enter enter--2" ref={strip} onScroll={e => { lastScroll = e.currentTarget.scrollLeft }}>
        {cards.map(card => (
          <RippleLink key={card.slug} to={`/work/${card.slug}`} className="card">
            <div className="card__media"><Thumb card={card} /></div>
            <h2 className="card__title">{card.headliner}</h2>
            <p className="card__meta">
              <span>{card.name}</span><Slash /><span>{dates(card.dateRange)}</span>
            </p>
          </RippleLink>
        ))}
      </div>
      <div className="edge-blur" aria-hidden><i /><i /><i /></div>
      <Footer />
    </main>
  )
}
