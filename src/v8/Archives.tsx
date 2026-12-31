import type { ArchiveItem } from '../v7/content'
import { fog, useEntrance } from '../v7/motion'
import { boxOf, INLINE_VIDEO_MAX_BYTES, isVideo, nameOf, srcOf, useArchives, useViewer } from '../v7/pages/Archives'
import { LoopVideo } from '../v7/shared'
import { ListHead } from './Head'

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
    <button type="button" className="archive" onClick={onOpen}>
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

  return (
    <main className="study archives" data-enter={useEntrance()}>
      <ListHead name="Archives" years={items.map(yearOf)} count={`${items.length} Pieces`} />
      <div className="archives__grid">
        {items.map((item, i) => <Piece key={item.filename} item={item} onOpen={() => open(i)} />)}
      </div>
      {viewer}
    </main>
  )
}
