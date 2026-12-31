import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { dates } from '../v7/shared'
import { short } from './projects'
import { useInk } from './useInk'

/** The row of labels that stays over a project. Back goes to Work, at
    this project. */
export default function Head({ card }: { card: WorkCard }) {
  return (
    <header className="head" ref={useInk()}>
      <Go to="/work" state={{ at: card.slug }} className="back"><img src="/v7/arrow.svg" width={11} height={11} alt="" />Back</Go>
      <div>
        <h1 className="label">{short(card.name)}</h1>
        <p className="quiet">{card.scope}</p>
      </div>
      <div className="head__role"><p>{card.role}</p><p className="quiet">{dates(card.dateRange)}</p></div>
    </header>
  )
}

/** The same row over Work and Archives: the years covered, the page, how many. */
export function ListHead({ name, years, count }: { name: string; years: string[]; count: string }) {
  const [first, last] = [years.reduce((a, b) => a < b ? a : b, '9999'), years.reduce((a, b) => a > b ? a : b, '')]
  return (
    <header className="head head--list" ref={useInk()}>
      <p>{last && `${first}—${last}`}</p>
      <div><h1 className="label">{name}</h1></div>
      <div className="head__role"><p>{last && count}</p></div>
    </header>
  )
}
