import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { short } from './projects'
import { useInk } from './useInk'

/** Back, which goes to Work at this project, and the project's name. */
export default function Head({ card }: { card: WorkCard }) {
  return (
    <header className="head head--study">
      <Go to="/work" state={{ at: card.slug }} className="back"><img src="/v7/arrow.svg" width={11} height={11} alt="" />Back</Go>
      <h1 className="label">{short(card.name)}</h1>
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
