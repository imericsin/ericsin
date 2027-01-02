import { useLayoutEffect, useRef, useState } from 'react'
import type { ArchiveItem } from '../v7/content'
import { fog, useEntrance } from '../v7/motion'
import { boxOf, INLINE_VIDEO_MAX_BYTES, isVideo, nameOf, srcOf, useArchives, useViewer } from '../v7/pages/Archives'
import { LoopVideo } from '../v7/shared'
import { ListHead } from './Head'

/** "within-logo-animation" reads "Within logo animation". */
const title = (file: string) => nameOf(file).replace(/[-_\s]+/g, ' ').replace(/^./, c => c.toUpperCase())
const yearOf = (item: ArchiveItem) => item.date.slice(-4)

/** Short animations that loop, kept as .mp4 for their size. Any other .mp4 is a video. */
const LOOPS = ['within-logo-animation', 'producer-logo-3d', 'chatbot-interaction', 'LVLUP-Logo_Dithered-Concept', 'Portfolio Fox Interaction', 'Day-One-Variable-Logo']
const kindOf = ({ filename }: ArchiveItem) =>
  /\.gif$/i.test(filename) || LOOPS.includes(nameOf(filename)) ? 'GIF' : isVideo(filename) ? 'Video' : 'Image'

const VIEWS = ['Large', 'Small', 'List'] as const
type View = (typeof VIEWS)[number]
let chosen: View = 'Large' // kept while the site is open

interface PieceProps { item: ArchiveItem; onOpen: () => void }

/** The piece itself, whole, in the middle of whatever square it is put in. */
function Print({ item }: { item: ArchiveItem }) {
  const src = srcOf(item.filename)
  const { width = 1, height = 1 } = boxOf(item)
  // As large as fits in 72% of the square, whichever way round it is.
  const size = { aspectRatio: `${width} / ${height}`, width: `${72 * Math.min(1, width / height)}%` }
  return (
    <span className="archive__print" style={size}>
      {!isVideo(item.filename)
        ? <img src={item.thumb ? `/archives/${encodeURI(item.thumb)}` : src} alt="" loading="lazy" decoding="async" />
        : item.size <= INLINE_VIDEO_MAX_BYTES ? <LoopVideo src={src} /> : <video src={src} muted playsInline preload="metadata" />}
    </span>
  )
}

/** Large and Small: equal squares, on Work's columns or twice as many. */
function Piece({ item, onOpen }: PieceProps) {
  return (
    <button type="button" className="archive" aria-label={`${title(item.filename)}, ${yearOf(item)}`} onClick={onOpen}>
      <span className="archive__mat" ref={fog} data-fog=""><Print item={item} /></span>
      <span className="archive__line"><span>{title(item.filename)}</span><span className="quiet">{yearOf(item)}</span></span>
    </button>
  )
}

/** List: names, years and types, with the one pointed at shown large on the left. Below
    1024px there is no room for that, so each row has its own small picture. */
function List({ items, open }: { items: ArchiveItem[]; open: (i: number) => void }) {
  const [at, setAt] = useState(0)
  return (
    <div className="archives__list">
      <div className="archive__mat archive__preview" aria-hidden="true">{items[at] && <Print key={items[at].filename} item={items[at]} />}</div>
      <ul>
        {items.map((item, i) => (
          <li key={item.filename}>
            <button type="button" className="archive__row" data-at={i === at || undefined} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => open(i)}>
              <span className="archive__mat"><Print item={item} /></span>
              <span>{title(item.filename)}</span>
              <span>{yearOf(item)}</span>
              <span className="chip">{kindOf(item)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Archives() {
  const items = useArchives()
  const { open, viewer } = useViewer(items)
  const [view, setView] = useState(chosen)
  const page = useRef<HTMLElement>(null)
  const held = useRef<{ i: number; top: number } | null>(null)
  const pieces = () => [...page.current!.querySelectorAll('.archive, .archive__row')]

  function change(next: View) {
    // Scrolled into the wall, the piece at the top stays where it is in the new view.
    const line = page.current!.querySelector('.head')!.getBoundingClientRect().bottom
    const i = pieces().findIndex(el => el.getBoundingClientRect().bottom > line)
    const top = pieces()[i]?.getBoundingClientRect().top
    held.current = i > 0 ? { i, top: Math.max(top, line) } : null
    chosen = next
    setView(next)
  }
  useLayoutEffect(() => {
    if (!held.current) return
    window.scrollBy(0, pieces()[held.current.i].getBoundingClientRect().top - held.current.top)
    held.current = null
  }, [view])

  const controls = (
    <div role="group" aria-label="View">
      {VIEWS.map(v => <button key={v} type="button" aria-pressed={v === view} onClick={() => change(v)}>{v}</button>)}
    </div>
  )

  return (
    <main className="study archives" data-view={view} data-enter={useEntrance()} ref={page}>
      <ListHead name="Archives" years={items.map(yearOf)} count={`${items.length} Pieces`} controls={controls} />
      {view === 'List'
        ? <List items={items} open={open} />
        : (
          <div className="archives__grid">
            {items.map((item, i) => <Piece key={item.filename} item={item} onOpen={() => open(i)} />)}
          </div>
        )}
      {viewer}
    </main>
  )
}
