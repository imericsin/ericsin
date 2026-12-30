import { useSyncExternalStore } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { fog, useEntrance } from '../v7/motion'
import { dates, sizeOf, Thumb } from '../v7/shared'

/** The bottom of the window goes soft, as on the original site: each layer blurs
    twice as much as the last, over the next eighth of the height. */
const Fade = () => (
  <div className="fade" aria-hidden>
    {[0.2, 0.4, 0.8, 1.6, 3.1, 6.3, 12.5, 25].map((blur, i) => {
      const at = i * 12.5
      const mask = `linear-gradient(transparent ${at}%, #000 ${at + 12.5}%, #000 ${at + 25}%, transparent ${at + 37.5}%)`
      return <div key={blur} style={{ backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, mask, WebkitMask: mask }} />
    })}
  </div>
)

/** One project: its thumbnail, whole, over its name. */
function Piece({ card }: { card: WorkCard }) {
  const { width = 4, height = 3 } = sizeOf(decodeURI(card.thumb))
  return (
    <Go to={`/work/${card.slug}`} className="piece" data-slug={card.slug}>
      <span className="cover" ref={fog} data-fog="" style={{ aspectRatio: `${width} / ${height}` }}><Thumb card={card} /></span>
      <h2 className="label">{card.name}</h2>
      <p className="quiet">{card.type}, {dates(card.dateRange)}</p>
    </Go>
  )
}

const wide = matchMedia('(min-width: 1024px)'), middle = matchMedia('(min-width: 768px)')
const listen = (f: () => void) => {
  for (const q of [wide, middle]) q.addEventListener('change', f)
  return () => { for (const q of [wide, middle]) q.removeEventListener('change', f) }
}

/**
 * Columns that stack on their own, so every thumbnail keeps its shape. Projects
 * are dealt across them in order, so the first row reads left to right.
 */
export default function Work({ cards }: { cards: WorkCard[] }) {
  const entrance = useEntrance()
  const columns = useSyncExternalStore(listen, () => wide.matches ? 3 : middle.matches ? 2 : 1)

  return (
    <main className="wall" data-enter={entrance}>
      <h1 className="sr-only">Eric Sin, selected work</h1>
      <div className="feed">
        {Array.from({ length: columns }, (_, side) => (
          <div className="feed__column" key={side}>
            {cards.map((card, i) => i % columns === side && <Piece key={card.slug} card={card} />)}
          </div>
        ))}
      </div>
      <Fade />
    </main>
  )
}
