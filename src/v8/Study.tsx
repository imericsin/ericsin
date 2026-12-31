import { type ReactNode, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { useEntrance } from '../v7/motion'
import { Block } from '../v7/pages/CaseStudy'
import { Overview } from './Copy'
import { dates } from '../v7/shared'
import Head from './Head'
import { short } from './projects'
import { useStudy } from './useStudy'

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

/** "Brand, Product", or one to a line, as a chip each. */
const chips = (text = '') => {
  const items = text.split(/[\n,]/).map(s => s.trim()).filter(Boolean)
  return items.length > 0 && <span className="chips">{items.map(s => <span key={s} className="chip">{s}</span>)}</span>
}

/** One project: its words and details stay on the left while the images scroll
    past on the right (Eric's old site had this). Archives reuses `.study`. */
export default function Study({ cards }: { cards: WorkCard[] }) {
  const { slug = '' } = useParams()
  const entrance = useEntrance()
  const study = useStudy(slug)
  const title = study?.meta.title
  useEffect(() => { if (title) document.title = `${title} — Eric Sin` }, [title])

  if (study === null) return <main className="study"><p>Not found. <Go to="/work" className="link">Back to the work</Go></p></main>
  const n = cards.findIndex(c => c.slug === slug)
  if (!study || n < 0) return <main className="study" />

  const [hero, ...blocks] = study.blocks.filter(b => b.type !== 'OVERVIEW')
  const card = cards[n]
  // Most links are press; the project's own site is the one with its name in it.
  const live = study.meta.links?.find(l => host(l.url).includes(slug.toLowerCase().replace(/\W/g, '')))
  const facts: [string, ReactNode][] = [
    ['Role', card.role],
    ['Year', dates(card.dateRange)],
    ['Type', chips(card.scope)],
    ['Industry', chips(study.meta.industry)],
    ['Live Project', live && <a href={live.url} target="_blank" rel="noopener noreferrer">{host(live.url)}</a>],
  ]
  const next = cards[(n + 1) % cards.length]

  return (
    <main className="study study--project" data-enter={entrance}>
      <div className="study__side">
        <Head card={card} />
        <div className="overview"><Overview study={study} /></div>
        <dl className="facts">
          {facts.map(([k, v]) => v && <div key={k}><dt className="quiet">{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
      <div className="study__blocks">
        <Block block={hero} hero={slug} />
        {blocks.map(b => <Block key={`${b.order}_${b.type}`} block={b} />)}
        <Go to={`/work/${next.slug}`} className="study__next"><span>Next</span><span>{short(next.name)}</span></Go>
      </div>
    </main>
  )
}
