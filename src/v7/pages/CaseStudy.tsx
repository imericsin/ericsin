import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import { BeforeAfter } from 'react-simple-before-after'
import type { WorkCard } from '../../hooks/useWorkIndex'
import type { AssetFile, LayoutBlock } from '../../types/work'
import { heroStill, studies } from '../content'
import Go from '../Go'
import { ease, ms, pickUp, reducedMotion, useEntrance } from '../motion'
import { dates, Footer, LoopVideo, Reveal, sizeOf } from '../shared'

function Media({ asset, eager }: { asset: AssetFile; eager?: boolean }) {
  return asset.kind === 'Video'
    ? <LoopVideo className="media" src={asset.src} poster={asset.fallback} />
    : <img className="media" src={asset.src} {...sizeOf(asset.src)} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

/**
 * The opening image. Arriving from its card, the thumbnail travels here and
 * dissolves into the hero as it goes: where the two match that is invisible,
 * and where they differ it is a crossfade inside one moving frame. It runs on
 * the page itself, so scrolling, clicking and leaving all work throughout.
 */
function Hero({ slug, asset }: { slug: string; asset: AssetFile }) {
  const frame = useRef<HTMLDivElement>(null)
  const [from] = useState(() => pickUp(slug))
  const { width, height } = sizeOf(asset.src)

  useLayoutEffect(() => {
    const el = frame.current!
    if (!from) return
    const { box, picture } = from
    const to = el.getBoundingClientRect()
    if (!to.height) return // no size on record, so nowhere to travel to
    // The hero shrunk until it just covers the thumbnail's box, trimmed to it.
    const scale = Math.max(box.width / to.width, box.height / to.height)
    const w = box.width / scale, h = box.height / scale
    const x = box.x + box.width / 2 - (to.x + to.width / 2)
    const y = box.y + box.height / 2 - (to.y + window.scrollY + to.height / 2) // the page is about to open at the top
    const inset = `inset(${(to.height - h) / 2}px ${(to.width - w) / 2}px round ${4 / scale}px)`
    const travel = reducedMotion() ? null : el.animate(
      { transform: [`translate(${x}px, ${y}px) scale(${scale})`, 'none'], clipPath: [inset, 'inset(0 round 4px)'] },
      { duration: ms('travel'), easing: ease('drawer') },
    )

    const thumb = document.createElement('div')
    thumb.className = 'hero__thumb'
    thumb.style.width = `${w}px`
    thumb.style.height = `${h}px`
    thumb.append(picture)
    el.append(thumb)
    let live = true
    const still = el.querySelector('img')!
    void Promise.race([still.decode().catch(() => {}), new Promise(r => setTimeout(r, 600))]).then(() => {
      if (!live) return
      thumb.animate({ opacity: [1, 0] }, { duration: ms('swap'), easing: ease('out'), fill: 'forwards' }).onfinish = () => thumb.remove()
    })
    return () => { live = false; travel?.cancel(); thumb.remove() }
  }, [from])

  return (
    <div ref={frame} className={`hero${from ? '' : ' wipe'}`} style={width ? { aspectRatio: `${width} / ${height}` } : undefined}>
      <img className="hero__still" src={heroStill(slug)} alt="" onError={e => { e.currentTarget.hidden = true }} />
      <Media asset={asset} eager />
    </div>
  )
}

/** A leading "## Heading" becomes the label; the rest is body copy. */
function split(text = '') {
  const clean = text.replace(/<!--[\s\S]*?-->/g, '').trim()
  const m = /^##\s+(.+)\n*/.exec(clean)
  return { label: m?.[1], body: m ? clean.slice(m[0].length).trim() : clean }
}

function Prose({ children }: { children: string }) {
  return (
    <div className="copy prose">
      <ReactMarkdown
        remarkPlugins={[remarkBreaks]}
        components={{
          a: ({ href, children }) => (
            <a className="link" href={href} {...(href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}

function Text({ text }: { text?: string }) {
  const { label, body } = split(text)
  if (!label && !body) return null
  return (
    <section className="study__text">
      {label && <h2 className="label">{label}</h2>}
      {body && <Prose>{body}</Prose>}
    </section>
  )
}

function Block({ block, hero }: { block: LayoutBlock; hero?: string }) {
  const { type, text, assets } = block
  switch (type) {
    case 'OVERVIEW': {
      // Copy follows a "---" separator; anything above it is authoring notes.
      const parts = (text ?? '').split(/(?:^|\n)---\n/)
      return <Text text={parts.length > 1 ? parts.slice(1).join('\n') : ''} />
    }
    case 'TEXT':
      return <Text text={text} />
    case '2COL':
    case '2COLTEXT': {
      const { label, body } = split(text)
      const [first, ...rest] = assets
      return (
        <section className="study__pair">
          <div>{first && <Media asset={first} />}</div>
          <div>
            {rest.map(a => <Media key={a.src} asset={a} />)}
            {(label || body) && (
              <div className="study__caption">
                {label && <h2 className="label">{label}</h2>}
                {body && <Prose>{body}</Prose>}
              </div>
            )}
          </div>
        </section>
      )
    }
    case 'COMP': {
      const [before, after] = assets
      if (!before || !after) return null
      return (
        <section>
          <BeforeAfter beforeImage={before.src} afterImage={after.src} style={{ width: '100%' }} />
          {text && <Prose>{text}</Prose>}
        </section>
      )
    }
    default:
      if (!assets[0]) return null
      return hero ? <Hero slug={hero} asset={assets[0]} /> : <Media asset={assets[0]} />
  }
}

const lines = (s?: string) => (s ?? '').split('\n').map(l => l.trim()).filter(Boolean)

export default function CaseStudy({ cards }: { cards: WorkCard[] }) {
  const { slug = '' } = useParams()
  const entrance = useEntrance()
  // Usually fetched before the link was even pressed, so there from the first frame.
  const [study, setStudy] = useState(() => studies.peek(slug))

  useEffect(() => {
    let live = true
    studies.load(slug).catch(() => null).then(s => { if (live) setStudy(s) })
    return () => { live = false }
  }, [slug])

  const title = study?.meta.title
  useEffect(() => { if (title) document.title = `${title} — Eric Sin` }, [title])

  if (study === null) {
    return (
      <main className="page">
        <div className="grid">
          <h1 className="display at-main">Not found. <Go to="/work"><span>Back to work</span></Go></h1>
        </div>
      </main>
    )
  }
  if (!study) return <main className="page" />

  const { meta, blocks } = study
  const role = lines(meta.role)
  const rail = [
    { label: 'Client', items: [meta.title] },
    { label: 'Role', items: role.slice(0, 1) },
    { label: 'Year', items: role.slice(1).map(dates) },
    { label: 'Scope', items: (meta.workScope ?? '').split(',').map(s => s.trim()).filter(Boolean) },
    { label: 'Industry', items: lines(meta.industry) },
  ].filter(r => r.items.length)
  const next = cards.length ? cards[(cards.findIndex(c => c.slug === slug) + 1) % cards.length] : null

  return (
    <main className="page study" data-enter={entrance}>
      <header className="grid">
        <Reveal as="h1" className="display at-main">{meta.headliner ?? meta.title}</Reveal>
      </header>
      <div className="grid study__body">
        <dl className="study__rail enter">
          {rail.map(r => (
            <div key={r.label}>
              <dt className="label">{r.label}</dt>
              {r.items.map(i => <dd key={i} className="copy">{i}</dd>)}
            </div>
          ))}
        </dl>
        <div className="study__blocks">
          {blocks.map((b, i) => <Block key={`${b.order}_${b.type}`} block={b} hero={i === 0 ? slug : undefined} />)}
        </div>
      </div>
      {next && next.slug !== slug && (
        <Go to={`/work/${next.slug}`} className="grid next">
          <span className="label">Next</span>
          <span className="display at-main">{next.name}</span>
        </Go>
      )}
      <Footer />
    </main>
  )
}
