import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useNavigationType } from 'react-router-dom'
import type { WorkCard } from '../../hooks/useWorkIndex'
import Go from '../Go'
import { cameFrom, carry, place, remember, useEntrance } from '../motion'
import { useStrip } from '../useStrip'
import { useSway } from '../useSway'
import { dates, EMAIL, Footer, Reveal, Slash, Thumb } from '../shared'

const STRIP = 'work-strip'
const PRESENT = 3 // cards that can be in view on arrival; the rest are simply there

export default function Work({ cards }: { cards: WorkCard[] }) {
  const strip = useRef<HTMLDivElement>(null)
  const from = useRef(cameFrom()).current
  const returning = from.startsWith('/work/')
  const back = useNavigationType() === 'POP' || returning
  const entrance = useEntrance(returning)
  const ready = cards.length > 0

  // Back where it was left, with the project just visited in focus.
  useLayoutEffect(() => {
    const el = strip.current
    if (!ready || !back || !el) return
    el.scrollLeft = place(STRIP)
    const card = el.querySelector<HTMLElement>(`[href="${CSS.escape(from)}"]`)
    const box = card?.getBoundingClientRect()
    if (box && box.right > 0 && box.left < window.innerWidth) card!.focus({ preventScroll: true })
    // Decided by how the page was reached, so only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  useStrip(strip, cards.length)
  useSway(strip, cards.length)

  return (
    <main className="work" data-enter={entrance}>
      <header className="grid">
        <Reveal as="h1" className="display at-main">Work</Reveal>
        <Reveal as="p" className="copy at-copy page-copy" delay={20} spread={40}>
          I’ve gotten to work across the industry over the past 15+ years. These are some small snapshots of my work. If you’re interested in working together, <a className="link" href={`mailto:${EMAIL}`}>contact me</a>.
        </Reveal>
      </header>
      {ready && <div className="strip" ref={strip} onScroll={e => remember(STRIP, e.currentTarget.scrollLeft)}>
        {cards.map((card, i) => {
          const on = i < PRESENT
          return (
            <Go
              key={card.slug}
              to={`/work/${card.slug}`}
              className="card"
              draggable={false}
              style={{ '--at': `${20 + i * 20}ms` } as CSSProperties}
              onLeave={() => {
                const media = strip.current?.querySelectorAll<HTMLElement>('.card__media')[i]
                if (media) carry(card.slug, media)
              }}
            >
              <div className={`card__media${on ? ' wipe' : ''}`}><Thumb card={card} /></div>
              <h2 className="card__title"><span className={on ? 'mask' : undefined}>{card.headliner}</span></h2>
              <p className={`card__meta${on ? ' mask' : ''}`}>
                <span>{card.name}</span><Slash /><span>{dates(card.dateRange)}</span>
              </p>
            </Go>
          )
        })}
      </div>}
      <div className="edge-blur" aria-hidden><i /><i /><i /></div>
      {ready && <Footer />}
    </main>
  )
}
