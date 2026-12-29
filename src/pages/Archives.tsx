import { useEffect, useRef, useState, useCallback, useContext } from 'react'
import { createPortal } from 'react-dom'
import PageFooter from '../components/PageFooter'
import { CardTooltipContext } from '../App'
import { useAutoplay } from '../hooks/useAutoplay'
import { useColumns } from '../hooks/useColumns'
import { fog } from '../lib/transitions'
import { delayAt } from '../lib/revealDelay'

interface ArchiveItem {
  filename: string
  date: string
  size: number
  width?: number
  height?: number
  /** Small webp for the grid, relative to /archives */
  thumb?: string
}

const VIDEO_RE = /\.mp4$/i
// Videos at or under this size autoplay inline in the grid, like an animated
// thumbnail — matches the case study Card treatment. Larger ones show a
// static first frame and only play once opened in the overlay.
const INLINE_VIDEO_MAX_BYTES = 2 * 1024 * 1024

// Mirrors the project's 3-tier breakpoint system (desktop 1200px+, tablet
// 1199–720px, mobile below 720px — see .archives-grid in v65.css).
const ARCHIVES_BREAKPOINTS = [
  { maxWidth: 719, columns: 2 },
  { maxWidth: 1199, columns: 3 },
]

/** Matches the closing transition on .archive-overlay-wrap in v65.css. */
const OVERLAY_EXIT_MS = 180

function isVideo(filename: string) {
  return VIDEO_RE.test(filename)
}

function ext(filename: string) {
  return filename.split('.').pop()?.toLowerCase() ?? ''
}


// Distribute items into N columns in order (top to bottom, left to right)
function toColumns(items: ArchiveItem[], n: number): ArchiveItem[][] {
  const cols: ArchiveItem[][] = Array.from({ length: n }, () => [])
  items.forEach((item, i) => cols[i % n].push(item))
  return cols
}

interface ArchiveCardProps {
  item: ArchiveItem
  onClick: () => void
  onEnter: () => void
  onLeave: () => void
  delay: string
}

function ArchiveCard({ item, onClick, onEnter, onLeave, delay }: ArchiveCardProps) {
  const src = `/archives/${item.filename}`
  const video = isVideo(item.filename)
  const inlinePlay = video && item.size <= INLINE_VIDEO_MAX_BYTES
  const videoRef = useRef<HTMLVideoElement>(null)
  useAutoplay(videoRef, inlinePlay)

  return (
    <button
      type="button"
      className="archive-card anim"
      style={{ animationDelay: delay }}
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* Intrinsic dimensions reserve layout height before the image decodes.
          Without them every card is zero-height on first paint, the grid
          collapses into the viewport, and loading="lazy" fetches everything. */}
      <div
        ref={fog}
        className="archive-card__asset"
        style={item.width && item.height ? { aspectRatio: `${item.width} / ${item.height}` } : undefined}
      >
        {video ? (
          <video
            ref={videoRef}
            src={src}
            muted
            playsInline
            loop
            preload="metadata"
            controls={false}
            className="archive-card__media"
          />
        ) : (
          <img
            src={item.thumb ? `/archives/${item.thumb}` : src}
            alt={item.filename}
            className="archive-card__media"
            loading="lazy"
            decoding="async"
            width={item.width}
            height={item.height}
          />
        )}
      </div>
      <div className="archive-card__meta">
        <span className="archive-card__name">{item.filename}</span>
        <span className="archive-card__year">{item.date}</span>
      </div>
    </button>
  )
}

interface OverlayProps {
  items: ArchiveItem[]
  index: number
  onClose: () => void
  onNav: (i: number) => void
}

function Overlay({ items, index, onClose, onNav }: OverlayProps) {
  const item = items[index]
  const src = `/archives/${item.filename}`
  const video = isVideo(item.filename)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Focus moves into the viewer, and back to the card it came from on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    closeRef.current?.focus({ preventScroll: true })
    return () => opener?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && index > 0) onNav(index - 1)
      if (e.key === 'ArrowRight' && index < items.length - 1) onNav(index + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, items.length, onClose, onNav])

  return (
    <div className="archive-overlay" role="dialog" aria-modal="true" aria-label={item.filename} onClick={onClose}>
      {/* InfoController */}
      <div className="archive-overlay__info" onClick={e => e.stopPropagation()}>
        <div className="archive-overlay__meta">
          <span className="archive-overlay__meta-name">{item.filename}</span>
          <span className="archive-overlay__meta-year">{item.date}</span>
        </div>
        <button ref={closeRef} type="button" className="archive-overlay__close" onClick={onClose} aria-label="Close">
          <span className="archive-overlay__close-label">ESC TO CLOSE</span>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="8.5" y1="8.5" x2="19.5" y2="19.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="19.5" y1="8.5" x2="8.5" y2="19.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Artwork — clicks on the surrounding empty space fall through to close */}
      <div className="archive-overlay__content">
        <div className="archive-overlay__artwork" onClick={e => e.stopPropagation()}>
          {video ? (
            <video
              key={src}
              src={src}
              controls
              autoPlay
              muted
              playsInline
              className="archive-overlay__media"
            />
          ) : (
            <img
              key={src}
              src={src}
              alt={item.filename}
              className="archive-overlay__media"
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default function Archives() {
  const [items, setItems] = useState<ArchiveItem[]>([])
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [overlayVisible, setOverlayVisible] = useState(false)
  const numCols = useColumns(ARCHIVES_BREAKPOINTS, 4)
  const { onEnter, onLeave } = useContext(CardTooltipContext)

  useEffect(() => {
    fetch('/archives/manifest.json')
      .then(r => r.json())
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  // Lock background scroll while the overlay is open. Pinning the body at a
  // negative offset keeps the scroll position and — unlike overflow:hidden —
  // stops the page from jumping when the scrollbar disappears.
  useEffect(() => {
    if (activeIndex === null) return
    const y = window.scrollY
    const { body } = document
    const prev = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    }
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    body.style.position = 'fixed'
    body.style.top = `-${y}px`
    body.style.width = '100%'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`

    return () => {
      body.style.position = prev.position
      body.style.top = prev.top
      body.style.width = prev.width
      body.style.paddingRight = prev.paddingRight
      window.scrollTo(0, y)
    }
  }, [activeIndex])

  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const openOverlay = useCallback((i: number) => {
    clearTimeout(closeTimer.current) // reopened while the last one was fading
    setActiveIndex(i)
    requestAnimationFrame(() => requestAnimationFrame(() => setOverlayVisible(true)))
  }, [])

  const closeOverlay = useCallback(() => {
    setOverlayVisible(false)
    closeTimer.current = setTimeout(() => setActiveIndex(null), OVERLAY_EXIT_MS)
  }, [])

  const navOverlay = useCallback((i: number) => {
    setActiveIndex(i)
  }, [])

  const cols = toColumns(items, numCols)

  return (
    <>
      <div className="page page--archives archives-page">
        <div className="archives-header">
          <h1 className="archives-title anim" style={{ animationDelay: '0.1s' }}>Archives</h1>
          <p className="archives-sub anim" style={{ animationDelay: '0.2s' }}>20 years of ideas, snippets, and small projects that left a trail of my work</p>
        </div>

        <div className="archives-grid">
          {cols.map((col, ci) => (
            <div key={ci} className="archives-col">
              {col.map((item, ri) => {
                const globalIndex = ri * numCols + ci
                return (
                  <ArchiveCard
                    key={item.filename}
                    item={item}
                    onClick={() => openOverlay(globalIndex)}
                    onEnter={onEnter}
                    onLeave={onLeave}
                    delay={delayAt(ri, ci)}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <PageFooter revealClass="anim" />

      {activeIndex !== null && createPortal(
        <div className={`archive-overlay-wrap${overlayVisible ? ' archive-overlay-wrap--visible' : ''}`}>
          <Overlay
            items={items}
            index={activeIndex}
            onClose={closeOverlay}
            onNav={navOverlay}
          />
        </div>,
        document.body
      )}
    </>
  )
}
