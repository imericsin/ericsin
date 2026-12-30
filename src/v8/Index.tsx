import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import { archives, type ArchiveItem } from '../v7/content'
import Go from '../v7/Go'
import { accent, number, short, year } from './projects'

const NONE: ArchiveItem[] = []

/** Leaves an open page for Home, at the project it came from. */
export const Close = ({ slug, className }: { slug?: string; className?: string }) => (
  <Go to="/" state={{ at: slug }} className={className}><Shut /></Go>
)
const Shut = () => <span className="shut">Close<img src="/v7/plus.svg" width={8} height={8} alt="" /></span>

/** One line of the list. While its page is open it says Close, and does that. */
function Row({ to, slug, open, inView, last, children, style }: {
  to: string; slug: string; open: boolean; inView?: boolean; last: ReactNode; children: ReactNode; style?: CSSProperties
}) {
  return (
    <Go to={open ? '/' : to} state={open ? { at: slug } : undefined} aria-current={open ? 'page' : undefined} data-in-view={inView || undefined} style={style}>
      {children}
      {open ? <Shut /> : <span>{last}</span>}
    </Go>
  )
}

/**
 * The list on the left. It never moves; the work changes beside it. It says two
 * different things: on Home every row is black and squares alone mark the
 * projects on screen, or the one pointed at; on a page, that page's row stays black, the rest go gray.
 */
export default function Index({ cards, open, inView }: { cards: WorkCard[]; open: string; inView: string[] }) {
  const [pieces, setPieces] = useState(() => archives.peek() ?? NONE)
  useEffect(() => { void archives.load().then(setPieces) }, [])
  const years = pieces.map(p => p.date.slice(-4)).sort()

  return (
    <nav className="index" aria-label="Pages" data-open={open || undefined}>
      {cards.map((c, i) => (
        <Row key={c.slug} to={`/work/${c.slug}`} slug={c.slug} open={c.slug === open} inView={inView.includes(c.slug)} last={year(c)} style={{ '--accent': accent(c.slug) } as CSSProperties}>
          <span>{number(i)}</span>
          <span>{short(c.name)}<i className="dot" /></span>
          <span className="index__type">{c.scope.split(', ').filter(s => s !== 'Design Systems').slice(0, 2).join(', ')}</span>
        </Row>
      ))}
      <Row to="/archives" slug="archives" open={open === 'archives'} last={years.length > 0 && `${years[0]}—${years[years.length - 1].slice(-2)}`}>
        <span>+</span>
        <span>Archives</span>
        <span className="index__type">{pieces.length > 0 && `${pieces.length} pieces`}</span>
      </Row>
      <Row to="/about" slug="about" open={open === 'about'} last="2006—26">
        <span>+</span>
        <span>About</span>
        <span className="index__type">Eric Sin</span>
      </Row>
    </nav>
  )
}
