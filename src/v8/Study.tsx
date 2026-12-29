import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go from '../v7/Go'
import { useEntrance } from '../v7/motion'
import { Block, Prose } from '../v7/pages/CaseStudy'
import { Overview, overview } from './Copy'
import Head from './Head'
import { short } from './projects'
import { useStudy } from './useStudy'

/** The same frame as Home, with all of one project in it. */
export default function Study({ cards }: { cards: WorkCard[] }) {
  const { slug = '' } = useParams()
  const entrance = useEntrance()
  const study = useStudy(slug)
  const title = study?.meta.title
  useEffect(() => { if (title) document.title = `${title} — Eric Sin` }, [title])

  if (study === null) return <main className="study"><p>Not found. <Go to="/" className="link">Back to the work</Go></p></main>
  const n = cards.findIndex(c => c.slug === slug)
  if (!study || n < 0) return <main className="study" />

  const [hero, ...blocks] = study.blocks.filter(b => b.type !== 'OVERVIEW')
  const { rest } = overview(study)
  const next = cards[(n + 1) % cards.length]

  return (
    <main className="study" data-enter={entrance}>
      <Head card={cards[n]} n={n} as="h1" />
      <div className="stacked-copy"><Overview study={study} /></div>
      <Block block={hero} hero={slug} />
      {rest && <section className="study__text"><Prose>{rest}</Prose></section>}
      {blocks.map(b => <Block key={`${b.order}_${b.type}`} block={b} />)}
      <Go to={`/work/${next.slug}`} className="study__next"><span>Next</span><span>{short(next.name)}</span></Go>
    </main>
  )
}
