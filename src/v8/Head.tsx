import type { CSSProperties } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import { dates } from '../v7/shared'
import { accent, number, short, year } from './projects'

/** The row of labels over a project: number, name and scope, role and dates. */
export default function Head({ card, n, as: Name = 'h2' }: { card: WorkCard; n: number; as?: 'h1' | 'h2' }) {
  return (
    <header className="head" style={{ '--accent': accent(card.slug) } as CSSProperties}>
      <p>{number(n)}</p>
      <div>
        <Name className="label">{short(card.name)}<i className="dot" /></Name>
        <p className="quiet">{card.scope}</p>
      </div>
      <div className="head__role"><p>{card.role}</p><p className="quiet">{dates(card.dateRange)}</p></div>
      <p className="head__year">{year(card)}</p>
    </header>
  )
}
