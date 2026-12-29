import { useEffect, useState, type CSSProperties } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import { archives, type ArchiveItem } from '../v7/content'
import Go from '../v7/Go'
import { accent, number, short, year } from './projects'

const NONE: ArchiveItem[] = []

/** The numbered list. It never moves; the work changes beside it. */
export default function Index({ cards, active }: { cards: WorkCard[]; active?: string }) {
  const [pieces, setPieces] = useState(() => archives.peek() ?? NONE)
  useEffect(() => { void archives.load().then(setPieces) }, [])
  const years = pieces.map(p => p.date.slice(-4)).sort()

  return (
    <nav className="index" aria-label="Projects">
      {cards.map((c, i) => (
        <Go key={c.slug} to={`/work/${c.slug}`} data-active={c.slug === active || undefined} style={{ '--accent': accent(c.slug) } as CSSProperties}>
          <span>{number(i)}</span>
          <span>{short(c.name)}<i className="dot" /></span>
          <span className="index__type">{c.scope.split(', ').filter(s => s !== 'Design Systems').slice(0, 2).join(', ')}</span>
          <span>{year(c)}</span>
        </Go>
      ))}
      <Go to="/archives" data-active={active === 'archives' || undefined}>
        <span>+</span>
        <span>Archives</span>
        <span className="index__type">{pieces.length > 0 && `${pieces.length} pieces`}</span>
        <span>{years.length > 0 && `${years[0]}—${years[years.length - 1].slice(-2)}`}</span>
      </Go>
    </nav>
  )
}
