import { useEffect, useMemo, useRef, useState } from 'react'
import { useColumns } from '../../hooks/useColumns'
import { archives, type ArchiveItem as Item } from '../content'
import { fog, useEntrance } from '../motion'
import { Footer, LoopVideo, Reveal, sizeOf } from '../shared'

// Videos up to this size loop inline; larger ones only play once opened.
export const INLINE_VIDEO_MAX_BYTES = 2 * 1024 * 1024
const COLUMNS = [{ maxWidth: 1199, columns: 2 }]

export const isVideo = (f: string) => /\.mp4$/i.test(f)
export const srcOf = (f: string) => `/archives/${encodeURI(f)}`
export const nameOf = (f: string) => f.replace(/\.\w+$/, '')
export const boxOf = (item: Item) => (item.width ? { width: item.width, height: item.height } : sizeOf(`/archives/${item.filename}`))

/** Resolves once an element has something to show, or has had long enough. */
function shown(el: HTMLImageElement | HTMLVideoElement) {
  const ready = el instanceof HTMLImageElement
    ? el.decode()
    : el.readyState >= 2 ? Promise.resolve() : new Promise(r => { el.onloadeddata = el.onerror = r })
  return Promise.race([ready.catch(() => {}), new Promise(r => setTimeout(r, 500))])
}

function Tile({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const src = srcOf(item.filename)
  const { width, height } = boxOf(item)
  return (
    <button type="button" className="tile" onClick={onOpen}>
      <span className="tile__media" ref={fog} data-fog="" style={width ? { aspectRatio: `${width} / ${height}` } : undefined}>
        {!isVideo(item.filename)
          ? <img src={src} alt="" width={width} height={height} loading="lazy" decoding="async" />
          : item.size <= INLINE_VIDEO_MAX_BYTES
            ? <LoopVideo src={src} />
            : <video src={src} muted playsInline preload="metadata" />}
      </span>
      <span className="tile__name">{nameOf(item.filename)}</span>
    </button>
  )
}

/** The full-size viewer: `open(i)` shows a piece, `viewer` goes at the end of the page. */
export function useViewer(items: Item[]) {
  // What the viewer shows, and what has been asked for. They differ only while
  // the next file is getting ready, so title, counter and media change as one.
  const [active, setActive] = useState<number | null>(null)
  const [wanted, setWanted] = useState(0)
  const [visits, setVisits] = useState(0) // reopening the same file starts it again
  const dialog = useRef<HTMLDialogElement>(null)
  const media = useRef(new Map<number, HTMLImageElement | HTMLVideoElement>())

  useEffect(() => {
    const el = media.current.get(wanted)
    if (active === null || active === wanted || !el) return
    let live = true
    void shown(el).then(() => { if (live) setActive(wanted) })
    return () => { live = false }
  }, [active, wanted])

  // Only the file in view plays. Its neighbours wait, loaded, on frame one.
  useEffect(() => {
    media.current.forEach((el, i) => {
      if (!(el instanceof HTMLVideoElement)) return
      if (i === active) { el.currentTime = 0; el.play().catch(() => {}) } else el.pause()
    })
  }, [active, visits])

  const item = active === null ? null : items[active]
  const step = (d: number) => setWanted(i => Math.max(0, Math.min(items.length - 1, i + d)))
  const nearby = active === null ? [] : [...new Set([active - 1, active, active + 1, wanted])].filter(i => items[i]).sort((a, b) => a - b)

  function open(index: number) {
    setActive(index)
    setWanted(index)
    setVisits(n => n + 1)
    dialog.current!.removeAttribute('data-instant')
    dialog.current!.showModal()
  }

  const viewer = (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label="Archive viewer"
      onClose={() => media.current.forEach(el => { if (el instanceof HTMLVideoElement) el.pause() })}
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
              Close <img src="/ui/plus.svg" width={12} height={12} alt="" />
            </button>
          </div>
          <div className="viewer__stage">
            {nearby.map(i => {
              const { filename } = items[i]
              const ref = (el: HTMLImageElement | HTMLVideoElement | null) => { if (el) media.current.set(i, el); else media.current.delete(i) }
              const props = { src: srcOf(filename), 'data-waiting': i === active ? undefined : '' }
              return isVideo(filename)
                ? <video key={filename} ref={ref} {...props} controls muted playsInline preload="auto" />
                : <img key={filename} ref={ref} {...props} alt={i === active ? nameOf(filename) : ''} />
            })}
          </div>
          <div className="viewer__bar">
            <button type="button" onClick={() => step(-1)} disabled={wanted === 0}>Previous</button>
            <span className="muted">{active + 1} of {items.length}</span>
            <button type="button" onClick={() => step(1)} disabled={wanted === items.length - 1}>Next</button>
          </div>
        </div>
      )}
    </dialog>
  )
  return { open, viewer }
}

export function useArchives() {
  const [items, setItems] = useState(() => archives.peek() ?? [])
  useEffect(() => { archives.load().then(setItems).catch(() => {}) }, [])
  return items
}

export default function Archives() {
  const items = useArchives()
  const { open, viewer } = useViewer(items)
  const entrance = useEntrance()
  const cols = useColumns(COLUMNS, 3)

  const years = useMemo(() => {
    const map = new Map<string, { item: Item; index: number }[]>()
    items.forEach((item, index) => {
      const year = item.date.slice(-4)
      map.set(year, [...(map.get(year) ?? []), { item, index }])
    })
    return [...map]
  }, [items])

  return (
    <main className="page archives" data-enter={entrance}>
      <header className="grid">
        <Reveal as="h1" className="display at-main">Archives</Reveal>
        <Reveal as="p" className="copy at-copy page-copy" delay={80}>20 years of ideas, snippets, and small projects that left a trail of my work.</Reveal>
      </header>

      <div className="enter">
        {years.map(([year, entries]) => (
          <section key={year} className="grid year">
            <h2 className="label year__label">{year}</h2>
            <div className="at-main year__cols">
              {Array.from({ length: cols }, (_, c) => (
                <div key={c}>
                  {entries.filter((_, i) => i % cols === c).map(({ item, index }) => (
                    <Tile key={item.filename} item={item} onOpen={() => open(index)} />
                  ))}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      {items.length > 0 && <Footer />}

      {viewer}
    </main>
  )
}
