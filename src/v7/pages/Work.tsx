import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Link, useNavigationType } from 'react-router-dom'
import type { WorkCard } from '../../hooks/useWorkIndex'
import { useSway } from '../useSway'
import { dates, EMAIL, Footer, Reveal, Slash, Thumb } from '../shared'

// Where the strip was left, so Back from a case study returns to that card.
let lastScroll = 0

export default function Work({ cards }: { cards: WorkCard[] }) {
  const strip = useRef<HTMLDivElement>(null)
  const navType = useNavigationType()
  const ready = cards.length > 0

  useLayoutEffect(() => {
    if (ready && navType === 'POP' && strip.current) strip.current.scrollLeft = lastScroll
  }, [ready, navType])

  useSway(strip, cards.length)

  return (
    <main className="work">
      <header className="grid">
        <Reveal as="h1" className="display at-main">Work</Reveal>
        <Reveal as="p" className="copy at-copy page-copy" delay={60}>
          I’ve gotten to work across the industry over the past 15+ years. These are some small snapshots of my work. If you’re interested in working together, <a className="link" href={`mailto:${EMAIL}`}>contact me</a>.
        </Reveal>
      </header>
      <div className="strip" ref={strip} onScroll={e => { lastScroll = e.currentTarget.scrollLeft }}>
        {cards.map((card, i) => (
          <Link key={card.slug} to={`/work/${card.slug}`} className="card" style={{ '--at': `${120 + Math.min(i, 3) * 70}ms` } as CSSProperties}>
            <div className="card__media wipe"><Thumb card={card} /></div>
            <h2 className="card__title"><span className="mask">{card.headliner}</span></h2>
            <p className="card__meta mask">
              <span>{card.name}</span><Slash /><span>{dates(card.dateRange)}</span>
            </p>
          </Link>
        ))}
      </div>
      <div className="edge-blur" aria-hidden><i /><i /><i /></div>
      <Footer />
    </main>
  )
}
