import { useEffect, useMemo, useRef, useState } from 'react'
import { useColumns } from '../../hooks/useColumns'
import { Footer, LoopVideo, Reveal } from '../shared'

interface Item {
  filename: string
  date: string // DD.MM.YYYY
  size: number
  width?: number
  height?: number
}

// Videos up to this size loop inline; larger ones only play once opened.
const INLINE_VIDEO_MAX_BYTES = 2 * 1024 * 1024
const COLUMNS = [{ maxWidth: 1199, columns: 2 }]

const isVideo = (f: string) => /\.mp4$/i.test(f)
const srcOf = (f: string) => `/archives/${encodeURI(f)}`
const nameOf = (f: string) => f.replace(/\.\w+$/, '')

function Tile({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const src = srcOf(item.filename)
  return (
    <button type="button" className="tile" onClick={onOpen}>
      <span className="tile__media" style={item.width ? { aspectRatio: `${item.width} / ${item.height}` } : undefined}>
        {!isVideo(item.filename)
          ? <img src={src} alt="" width={item.width} height={item.height} loading="lazy" decoding="async" />
          : item.size <= INLINE_VIDEO_MAX_BYTES
            ? <LoopVideo src={src} />
            : <video src={src} muted playsInline preload="metadata" />}
      </span>
      <span className="tile__name">{nameOf(item.filename)}</span>
    </button>
  )
}

export default function Archives() {
  const [items, setItems] = useState<Item[]>([])
  const [active, setActive] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const cols = useColumns(COLUMNS, 3)

  useEffect(() => {
    fetch('/archives/manifest.json').then(r => r.json()).then(setItems).catch(() => setItems([]))
  }, [])

  const years = useMemo(() => {
    const map = new Map<string, { item: Item; index: number }[]>()
    items.forEach((item, index) => {
      const year = item.date.slice(-4)
      map.set(year, [...(map.get(year) ?? []), { item, index }])
    })
    return [...map]
  }, [items])

  const item = active === null ? null : items[active]
  const step = (d: number) => setActive(i => (i === null ? i : Math.max(0, Math.min(items.length - 1, i + d))))

  return (
    <main className="page archives">
      <header className="grid">
        <Reveal as="h1" className="display at-main">Archives</Reveal>
        <Reveal as="p" className="copy at-copy page-copy" delay={60}>20 years of ideas, snippets, and small projects that left a trail of my work.</Reveal>
      </header>

      <div className="enter enter--2">
        {years.map(([year, entries]) => (
          <section key={year} className="grid year">
            <h2 className="label year__label">{year}</h2>
            <div className="at-main year__cols">
              {Array.from({ length: cols }, (_, c) => (
                <div key={c}>
                  {entries.filter((_, i) => i % cols === c).map(({ item, index }) => (
                    <Tile key={item.filename} item={item} onOpen={() => { setActive(index); dialog.current?.showModal() }} />
                  ))}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <Footer />

      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Archive viewer"
        onClose={() => setActive(null)}
        onClick={e => { if (!(e.target as HTMLElement).closest('button, img, video')) dialog.current?.close() }}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft') step(-1)
          if (e.key === 'ArrowRight') step(1)
        }}
      >
        {item && active !== null && (
          <div className="viewer__inner">
            <div className="viewer__bar">
              <p><span className="label">{nameOf(item.filename)}</span> <span className="muted">{item.date}</span></p>
              <button type="button" className="directory directory--close" onClick={() => dialog.current?.close()}>
                Close <img src="/v7/plus.svg" width={12} height={12} alt="" />
              </button>
            </div>
            <div className="viewer__stage">
              {isVideo(item.filename)
                ? <video key={item.filename} src={srcOf(item.filename)} controls autoPlay muted playsInline />
                : <img key={item.filename} src={srcOf(item.filename)} alt={nameOf(item.filename)} />}
            </div>
            <div className="viewer__bar">
              <button type="button" onClick={() => step(-1)} disabled={active === 0}>Previous</button>
              <span className="muted">{active + 1} of {items.length}</span>
              <button type="button" onClick={() => step(1)} disabled={active === items.length - 1}>Next</button>
            </div>
          </div>
        )}
      </dialog>
    </main>
  )
}
