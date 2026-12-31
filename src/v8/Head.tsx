import type { ReactNode } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { short } from './projects'
import { useInk } from './useInk'

/** Back, which goes to Work at this project, and under it the project's name. On narrow windows only Back
    stays in view. */
export default function Head({ card }: { card: WorkCard }) {
  return (
    <>
      <header className="head head--study">
        <Go to="/work" state={{ at: card.slug }} className="back"><img src="/v7/arrow.svg" width={11} height={11} alt="" />Back</Go>
      </header>
      <h1 className="study__name">{short(card.name)}</h1>
    </>
  )
}

interface ListProps { name: string; years: string[]; count: string; children?: string; controls?: ReactNode }

/** Over Work and Archives: the years covered, the page and how many, and any controls.
    These stay in view; the sentence under them (`children`) scrolls away with the page. */
export function ListHead({ name, years, count, children, controls }: ListProps) {
  const [first, last] = [years.reduce((a, b) => a < b ? a : b, '9999'), years.reduce((a, b) => a > b ? a : b, '')]
  return (
    <>
      <header className="head head--list" ref={useInk()}>
        <p className="head__years">{last && `${first}—${last.slice(-2)}`}</p>
        <div className="head__name"><h1 className="label">{name}</h1><p className="quiet">{last && count}</p></div>
        {controls && <div className="head__controls">{controls}</div>}
      </header>
      <div className="intro">{children && <p>{children}</p>}</div>
    </>
  )
}
