import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import { BeforeAfter } from 'react-simple-before-after'
import type { AssetFile, LayoutBlock } from '../../types/work'
import { hasStill, heroStill } from '../content'
import { fog, settled } from '../motion'
import { LoopVideo, sizeOf } from '../shared'
import tiny from '../tiny.json'

function Media({ asset }: { asset: AssetFile }) {
  return asset.kind === 'Video'
    ? <LoopVideo className="media" src={asset.src} poster={asset.fallback} />
    : <img className="media" src={asset.src} {...sizeOf(asset.src)} alt="" loading="lazy" decoding="async" />
}

const Figure = ({ asset }: { asset: AssetFile }) => <div ref={fog} data-fog=""><Media asset={asset} /></div>

/** The opening image, over a small still that is there before it, over a few blurred pixels that
    are always there. The large one comes in whole, and only once the page has finished arriving:
    unpacking it during the change is what made that stutter. */
export function Hero({ slug, asset }: { slug: string; asset: AssetFile }) {
  const { width, height } = sizeOf(asset.src)
  const video = asset.kind === 'Video'
  const blur = (tiny as Record<string, string>)[slug]
  const [late] = useState(() => !hasStill(slug))
  const [full, setFull] = useState(false)
  const kept = useRef<HTMLImageElement>(null) // so it is not unpacked twice
  const picture = {
    sizes: '(min-width: 1024px) 70vw, 100vw',
    srcSet: `${heroStill(slug).replace('.webp', '-full.webp')} ${Math.min(2800, width ?? 2800)}w${width && width > 2800 ? `, ${encodeURI(asset.src)} ${width}w` : ''}`,
  }
  useEffect(() => {
    let live = true
    const img = video ? null : Object.assign(new Image(), picture)
    void settled().then(async () => {
      await img?.decode().catch(() => {})
      if (live) { kept.current = img; setFull(true) }
    })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, video])
  return (
    <div ref={fog} data-fog="" className="hero" style={{ aspectRatio: width ? `${width} / ${height}` : undefined, backgroundImage: blur && `url(${blur})` }}>
      <img className="hero__still" src={heroStill(slug)} alt="" data-late={late || undefined} onLoad={e => { delete e.currentTarget.dataset.late }} onError={e => { e.currentTarget.hidden = true }} />
      {full && (video ? <Media asset={asset} /> : <img className="media hero__full" src={asset.src} {...picture} alt="" />)}
    </div>
  )
}

/** A leading "## Heading" becomes the label; the rest is body copy. */
function split(text = '') {
  const clean = text.replace(/<!--[\s\S]*?-->/g, '').trim()
  const m = /^##\s+(.+)\n*/.exec(clean)
  return { label: m?.[1], body: m ? clean.slice(m[0].length).trim() : clean }
}

/** Straight quotes in the files are set as proper ones, as on Index. */
const typeset = (s: string) => s
  .replace(/(^|[\s([—-])"/g, '$1“').replace(/"/g, '”')
  .replace(/(^|[\s([—“-])'/g, '$1‘').replace(/'/g, '’')
  .replace(/—/g, '\u2060—') // a dash never starts a line

export function Prose({ children }: { children: string }) {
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
        {typeset(children)}
      </ReactMarkdown>
    </div>
  )
}

/** "Fig.1: …" is a caption, centred under its images. Anything else is copy, set left
    under (or, with one image, beside) the right-hand one. */
const isFigure = (text = '') => /^(fig|ex)\b/i.test(text.trim())

function Caption({ text }: { text?: string }) {
  const { label, body } = split(text)
  if (!label && !body) return null
  return (
    <div className={isFigure(body) ? 'study__caption' : 'study__note'}>
      {label && <h2 className="label">{typeset(label)}</h2>}
      {body && <Prose>{body}</Prose>}
    </div>
  )
}

function Text({ text }: { text?: string }) {
  const { label, body } = split(text)
  if (!label && !body) return null
  return (
    <section className="study__text">
      {label && <h2 className="label">{typeset(label)}</h2>}
      {body && <Prose>{body}</Prose>}
    </section>
  )
}

export function Block({ block, hero }: { block: LayoutBlock; hero?: string }) {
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
      const [first, ...rest] = assets
      const caption = <Caption text={text} />
      return (
        <section className="study__pair">
          <div>{first && <Figure asset={first} />}</div>
          <div>
            {rest.map(a => <Figure key={a.src} asset={a} />)}
            {!isFigure(text) && caption}
          </div>
          {isFigure(text) && caption}
        </section>
      )
    }
    case 'COMP': {
      const [before, after] = assets
      if (!before || !after) return null
      const { width, height } = sizeOf(before.src)
      return (
        <section className="study__comp">
          <div ref={fog} data-fog="" style={width ? { aspectRatio: `${width} / ${height}` } : undefined}>
            <BeforeAfter beforeImage={before.src} afterImage={after.src} style={{ width: '100%' }} />
          </div>
          <Caption text={text} />
        </section>
      )
    }
    default:
      if (!assets[0]) return null
      return hero ? <Hero slug={hero} asset={assets[0]} /> : <Figure asset={assets[0]} />
  }
}
