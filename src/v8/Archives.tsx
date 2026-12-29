import { useEffect, useState } from 'react'
import type { ArchiveItem } from '../v7/content'
import { fog, useEntrance } from '../v7/motion'
import { boxOf, INLINE_VIDEO_MAX_BYTES, isVideo, nameOf, srcOf, useArchives, useViewer } from '../v7/pages/Archives'
import { LoopVideo } from '../v7/shared'
import { ArchivesCopy } from './Copy'

/** "within-logo-animation" reads "Within logo animation". */
const title = (file: string) => nameOf(file).replace(/[-_\s]+/g, ' ').replace(/^./, c => c.toUpperCase())
const yearOf = (item: ArchiveItem) => item.date.slice(-4)

/** Every piece sits whole in the middle of the same square, two to a row, on the
    halves Home's image pairs use. `.archive__print` is the piece itself, for
    anything that should frame it. */
function Piece({ item, onOpen }: { item: ArchiveItem; onOpen: () => void }) {
  const src = srcOf(item.filename)
  const { width = 1, height = 1 } = boxOf(item)
  // As large as fits in 72% of the square, whichever way round it is.
  const size = { aspectRatio: `${width} / ${height}`, width: `${72 * Math.min(1, width / height)}%` }
  return (
    <button type="button" className="archive" data-year={yearOf(item)} onClick={onOpen}>
      <span className="archive__mat" ref={fog} data-fog="">
        <span className="archive__print" style={size}>
          {!isVideo(item.filename)
            ? <img src={src} alt="" loading="lazy" decoding="async" />
            : item.size <= INLINE_VIDEO_MAX_BYTES ? <LoopVideo src={src} /> : <video src={src} muted playsInline preload="metadata" />}
        </span>
      </span>
      <span className="archive__line"><span>{title(item.filename)}</span><span className="quiet">{yearOf(item)}</span></span>
    </button>
  )
}

export default function Archives() {
  const items = useArchives()
  const { open, viewer } = useViewer(items)
  const [year, setYear] = useState('')

  // The label at the top follows the row in view.
  useEffect(() => {
    if (!items.length) return
    const pieces = [...document.querySelectorAll<HTMLElement>('.archive')]
    let frame = 0
    const read = () => {
      frame = 0
      const seen = pieces.find(p => p.getBoundingClientRect().bottom > 160)
      setYear((seen ?? pieces[pieces.length - 1]).dataset.year!)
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
  }, [items])

  return (
    <main className="study archives" data-enter={useEntrance()}>
      <header className="head">
        <p>{year || (items[0] && yearOf(items[0]))}</p>
        <div><h1 className="label">Archives</h1></div>
        {items.length > 0 && <div className="head__role"><p>{items.length} pieces</p><p className="quiet">{yearOf(items[items.length - 1])}—{yearOf(items[0])}</p></div>}
      </header>
      <div className="stacked-copy"><ArchivesCopy /></div>
      <div className="archives__grid">
        {items.map((item, i) => <Piece key={item.filename} item={item} onOpen={() => open(i)} />)}
      </div>
      {viewer}
    </main>
  )
}
