import { useSyncExternalStore } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { fog, useEntrance } from '../v7/motion'
import { dates, sizeOf, Thumb } from '../v7/shared'
import { ListHead } from './Head'
import { years } from './projects'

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

const wide = matchMedia('(min-width: 1024px)'), middle = matchMedia('(min-width: 600px)')
const listen = (f: () => void) => {
  for (const q of [wide, middle]) q.addEventListener('change', f)
  return () => { for (const q of [wide, middle]) q.removeEventListener('change', f) }
}

/** Full rows are dealt across in order, so they read left to right. Any left over at the
    end go wherever there is the most room, not on a row of their own (Eric's ask). */
function deal(cards: WorkCard[], columns: number) {
  const stacks = Array.from({ length: columns }, () => ({ tall: 0, cards: [] as WorkCard[] }))
  const rows = Math.floor(cards.length / columns) * columns
  cards.forEach((card, i) => {
    const { width = 4, height = 3 } = sizeOf(decodeURI(card.thumb))
    const to = i < rows ? stacks[i % columns] : stacks.reduce((a, b) => (b.tall < a.tall ? b : a))
    to.cards.push(card)
    to.tall += height / width + 0.17 // the caption and the gap, as a share of the column's width
  })
  return stacks.map(s => s.cards)
}

/** Columns that stack on their own, so every thumbnail keeps its shape. */
export default function Work({ cards }: { cards: WorkCard[] }) {
  const entrance = useEntrance()
  const columns = useSyncExternalStore(listen, () => wide.matches ? 3 : middle.matches ? 2 : 1)

  return (
    <main className="wall" data-enter={entrance}>
      <ListHead name="Work" years={cards.flatMap(years)} count={`${cards.length} Case Studies`}>
        A collection of some work I’ve done across disciplines over the past few years.
      </ListHead>
      <div className="feed">
        {deal(cards, columns).map((column, side) => (
          <div className="feed__column" key={side}>
            {column.map(card => <Piece key={card.slug} card={card} />)}
          </div>
        ))}
      </div>
    </main>
  )
}
