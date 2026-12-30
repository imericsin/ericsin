import type { CSSProperties } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { accent, number, short, year } from './projects'

const Shut = () => <span className="shut">Close<img src="/v7/plus.svg" width={8} height={8} alt="" /></span>
/** Leaves a project for Home, at that project. */
export const Close = ({ slug, className }: { slug: string; className?: string }) => (
  <Go to="/" state={{ at: slug }} className={className}><Shut /></Go>
)

/**
 * The projects, on the left of every page. It never moves; the work changes
 * beside it. It says two different things: on Home every row is black and
 * squares alone mark the projects on screen, or the one pointed at; inside a
 * project its row stays black, the rest go gray, and the row closes it.
 */
export default function Index({ cards, open, inView }: { cards: WorkCard[]; open?: string; inView: string[] }) {
  return (
    <nav className="index" aria-label="Projects" data-open={open}>
      {cards.map((c, i) => {
        const here = c.slug === open
        return (
          <Go key={c.slug} to={here ? '/' : `/work/${c.slug}`} state={here ? { at: c.slug } : undefined}
            aria-current={here ? 'page' : undefined} data-in-view={inView.includes(c.slug) || undefined}
            style={{ '--accent': accent(c.slug) } as CSSProperties}>
            <span>{number(i)}</span>
            <span>{short(c.name)}<i className="dot" /></span>
            <span className="index__type">{c.scope.split(', ').filter(s => s !== 'Design Systems').slice(0, 2).join(', ')}</span>
            {here ? <Shut /> : <span>{year(c)}</span>}
          </Go>
        )
      })}
    </nav>
  )
}
