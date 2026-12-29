import { useEffect } from 'react'
import type { WorkCard } from '../hooks/useWorkIndex'
import { heroStill } from '../v7/content'
import Go from '../v7/Go'
import { fog, useEntrance } from '../v7/motion'
import { LoopVideo, sizeOf } from '../v7/shared'
import { Bio, Links } from './Copy'
import Head from './Head'
import { pair } from './projects'
import { useStudy } from './useStudy'

/** Two smaller images under each big one. Eric is trying Home without them;
    true brings them back. */
const PAIRS = false

/** One project: its labels and the image its page opens with. */
function Project({ card, n }: { card: WorkCard; n: number }) {
  const hero = useStudy(card.slug)?.blocks.find(b => b.assets.length)?.assets[0]
  const { width = 16, height = 9 } = hero ? sizeOf(hero.src) : {}
  return (
    <article className="piece" data-slug={card.slug}>
      <Go to={`/work/${card.slug}`}>
        <Head card={card} n={n} />
        <div className="cover" ref={fog} data-fog="" style={{ aspectRatio: `${width} / ${height}` }}>
          {hero && (hero.kind === 'Video'
            ? <><img src={heroStill(card.slug)} alt="" /><LoopVideo src={hero.src} /></>
            : <img src={`/v7/posters/${encodeURIComponent(card.slug)}-cover.webp`} alt="" loading="lazy" decoding="async" />)}
        </div>
        {PAIRS && <div className="pair">
          {pair(card.slug).map(src => (
            <div className="cover" key={src} ref={fog} data-fog=""><img src={src} alt="" loading="lazy" decoding="async" /></div>
          ))}
        </div>}
      </Go>
    </article>
  )
}

export default function Home({ cards, onActive }: { cards: WorkCard[]; onActive: (slug: string) => void }) {
  const entrance = useEntrance()

  // The active project is the one whose labels are at the top of the window.
  useEffect(() => {
    if (!cards.length) return
    const pieces = [...document.querySelectorAll<HTMLElement>('.piece')]
    let frame = 0
    const read = () => {
      frame = 0
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const reached = pieces.filter(p => p.getBoundingClientRect().top < 120).length
      onActive(pieces[atEnd ? pieces.length - 1 : Math.max(0, reached - 1)].dataset.slug!)
    }
    const ask = () => { frame ||= requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [cards, onActive])

  return (
    <main className="feed" data-enter={entrance}>
      <h1 className="sr-only">Eric Sin, selected work</h1>
      <div className="stacked-copy"><Bio /><Links /></div>
      {cards.map((card, i) => <Project key={card.slug} card={card} n={i} />)}
    </main>
  )
}
