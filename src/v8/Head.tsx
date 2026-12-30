import type { CSSProperties } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import { dates } from '../v7/shared'
import { Close } from './Index'
import { accent, number, short, year } from './projects'

/** The row of labels over a project: number, name and scope, role and dates. */
export default function Head({ card, n, open }: { card: WorkCard; n: number; open?: boolean }) {
  const Name = open ? 'h1' : 'h2'
  return (
    <header className="head" style={{ '--accent': accent(card.slug) } as CSSProperties}>
      <p>{number(n)}</p>
      <div>
        <Name className="label">{short(card.name)}<i className="dot" /></Name>
        <p className="quiet">{card.scope}</p>
      </div>
      <div className="head__role"><p>{card.role}</p><p className="quiet">{dates(card.dateRange)}</p></div>
      {open ? <Close slug={card.slug} className="head__year" /> : <p className="head__year">{year(card)}</p>}
    </header>
  )
}
