import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import { BeforeAfter } from 'react-simple-before-after'
import type { WorkCard } from '../../hooks/useWorkIndex'
import { parseLayout, resolveAssets } from '../../lib/parseLayout'
import type { AssetFile, LayoutBlock, WorkMeta } from '../../types/work'
import { RippleLink } from '../ripple'
import { dates, Footer, LoopVideo } from '../shared'

function Media({ asset, eager }: { asset: AssetFile; eager?: boolean }) {
  return asset.kind === 'Video'
    ? <LoopVideo className="media" src={asset.src} poster={asset.fallback} />
    : <img className="media" src={asset.src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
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

function Block({ block }: { block: LayoutBlock }) {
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
      return assets[0] ? <Media asset={assets[0]} eager={type === 'FULLHERO'} /> : null
  }
}

const lines = (s?: string) => (s ?? '').split('\n').map(l => l.trim()).filter(Boolean)

export default function CaseStudy({ cards }: { cards: WorkCard[] }) {
  const { slug = '' } = useParams()
  const [study, setStudy] = useState<{ meta: WorkMeta; blocks: LayoutBlock[] } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let live = true
    const base = `/work/${encodeURIComponent(slug)}`
    Promise.all([fetch(`${base}/layout.md`), fetch(`${base}/assets.json`)])
      .then(async ([layout, assets]) => {
        const raw = layout.ok ? await layout.text() : ''
        // The SPA fallback answers unknown paths with index.html and a 200.
        if (!raw.startsWith('---')) throw new Error('No such case study')
        const files: string[] = assets.ok ? await assets.json() : []
        const { meta, blocks } = parseLayout(raw, slug)
        if (!live) return
        setStudy({ meta, blocks: resolveAssets(files, slug, blocks) })
        document.title = `${meta.title} — Eric Sin`
      })
      .catch(() => live && setError(true))
    return () => { live = false }
  }, [slug])

  if (error) {
    return (
      <main className="page">
        <div className="grid">
          <h1 className="display at-main">Not found. <RippleLink to="/work"><span>Back to work</span></RippleLink></h1>
        </div>
      </main>
    )
  }
  if (!study) return <main className="page" data-loading />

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
    <main className="page study">
      <header className="grid enter">
        <h1 className="display at-main">{meta.headliner ?? meta.title}</h1>
      </header>
      <div className="grid study__body enter enter--2">
        <dl className="study__rail">
          {rail.map(r => (
            <div key={r.label}>
              <dt className="label">{r.label}</dt>
              {r.items.map(i => <dd key={i} className="copy">{i}</dd>)}
            </div>
          ))}
        </dl>
        <div className="study__blocks">
          {blocks.map(b => <Block key={`${b.order}_${b.type}`} block={b} />)}
        </div>
      </div>
      {next && next.slug !== slug && (
        <RippleLink to={`/work/${next.slug}`} className="grid next">
          <span className="label">Next</span>
          <span className="display at-main">{next.name}</span>
        </RippleLink>
      )}
      <Footer />
    </main>
  )
}
