import { useEffect, useRef } from 'react'

/** The labels over Work, Archives and projects, and the line at the bottom, have no background, so each one goes
    black or white to suit the image passing behind it (`data-on`, styled in v8.css), and
    changes partway along where an image's edge does. */
const N = 40
const DARK = 0.24 // luminance; at 0.18 black and white read equally well, and white looks better just above it
const seen = new WeakMap<Element, { grid: Float32Array; at: number }>()
let ctx: CanvasRenderingContext2D | null = null

/** How light the picture is, as a small grid. Read once for an image, twice a second for a video. */
function gridOf(el: HTMLImageElement | HTMLVideoElement) {
  const video = el instanceof HTMLVideoElement
  const old = seen.get(el), now = performance.now()
  if (old && (!video || now - old.at < 500)) return old.grid
  if (video ? el.readyState < 2 : !el.complete || !el.naturalWidth) return old?.grid
  if (!ctx) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = N
    ctx = canvas.getContext('2d', { willReadFrequently: true })
  }
  if (!ctx) return
  ctx.fillStyle = '#fff' // behind anything see-through
  ctx.fillRect(0, 0, N, N)
  ctx.drawImage(el, 0, 0, N, N)
  const { data } = ctx.getImageData(0, 0, N, N)
  const grid = Float32Array.from({ length: N * N }, (_, i) => (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255)
  seen.set(el, { grid, at: now })
  return grid
}

type Media = HTMLImageElement | HTMLVideoElement
type Ink = '' | 'light' | 'dark'

/** Which way the part of a picture inside a box goes. Pictures fill their own box,
    cropped evenly where the shape differs. */
function inkOn(el: Media, left: number, right: number, top: number, bottom: number): Ink {
  const fog = el.closest<HTMLElement>('[data-fog]')
  const grid = (!fog || fog.dataset.fog === 'done') && gridOf(el) // still clearing: mostly white
  if (!grid) return ''
  const pic = el.getBoundingClientRect()
  const [w, h] = el instanceof HTMLVideoElement ? [el.videoWidth, el.videoHeight] : [el.naturalWidth, el.naturalHeight]
  const scale = Math.max(pic.width / w, pic.height / h)
  const cell = (v: number, start: number, size: number, full: number) =>
    Math.min(N - 1, Math.max(0, Math.floor((v - start + (full - size) / 2) / full * N)))
  const [x0, x1] = [left, right].map(x => cell(x, pic.left, pic.width, w * scale))
  const [y0, y1] = [top, bottom].map(y => cell(y, pic.top, pic.height, h * scale))
  let sum = 0, n = 0
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { sum += grid[y * N + x]; n++ }
  // Averaged as the screen shows it, which is how the blur mixes it too.
  return (sum / n) ** 2.2 < DARK ? 'dark' : 'light'
}

/** The inks along one line of text, split where a picture starts or ends. `pad` looks a
    little further around, as the blur under the bottom line does. */
function inksOf(line: Element, media: Media[], pad = 0) {
  const box = line.getBoundingClientRect(), middle = box.top + box.height / 2
  const under = media.map(el => ({ el, pic: el.getBoundingClientRect() }))
    .filter(({ pic }) => pic.top <= middle && pic.bottom >= middle && pic.left < box.right && pic.right > box.left)
  const edges = [box.left, ...under.flatMap(({ pic }) => [pic.left, pic.right]).filter(x => x > box.left && x < box.right), box.right].sort((a, b) => a - b)
  const runs: { ink: Ink; from: number; to: number }[] = []
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = [edges[i - 1], edges[i]]
    if (b - a < 0.5) continue
    let ink: Ink = ''
    for (const { el, pic } of under) if (pic.left <= a + 0.1 && pic.right >= b - 0.1) ink = inkOn(el, a - pad, b + pad, box.top - pad, box.bottom + pad) || ink
    const last = runs[runs.length - 1]
    if (last?.ink === ink) last.to = b - box.left
    else runs.push({ ink, from: a - box.left, to: b - box.left })
  }
  return runs
}

/** One ink is an attribute; two or more are a hard-edged gradient showing through the letters. */
function paint(line: HTMLElement, runs: ReturnType<typeof inksOf>) {
  const on = runs[0]?.ink ?? ''
  if (line.dataset.on !== on) line.dataset.on = on
  const stops = runs.length < 2 ? '' : runs.map(r => `var(--on-${r.ink || 'none'}) ${r.from.toFixed(1)}px ${r.to.toFixed(1)}px`).join(', ')
  if ((line.dataset.split ?? '') === stops) return
  if (stops) line.dataset.split = stops
  else delete line.dataset.split
  line.style.backgroundImage = stops && `linear-gradient(90deg, ${stops})`
}

export function useInk() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const wide = matchMedia('(min-width: 1024px)')
    let frame = 0
    const read = () => {
      frame = 0
      if (!ref.current || !wide.matches) return
      const band = ref.current.getBoundingClientRect()
      const media = [...document.querySelectorAll<Media>('main img, main video')].filter(el => {
        const r = el.getBoundingClientRect()
        return r.top < band.bottom && r.bottom > band.top && !ref.current!.contains(el)
      })
      const lines = [...ref.current.querySelectorAll<HTMLElement>('p, h1, a:not(p a)')]
      const pad = ref.current.matches('.dock') ? 24 : 0
      const inks = lines.map(l => {
        const pages = l.closest('.pages') // three links, one ink: whichever suits most of the row
        return pages
          ? inksOf(pages, media, pad).sort((a, b) => b.to - b.from - a.to + a.from).slice(0, 1)
          : inksOf(l, media, pad)
      })
      lines.forEach((l, i) => paint(l, inks[i]))
    }
    const ask = () => { frame ||= requestAnimationFrame(read) }
    ask()
    const beat = setInterval(ask, 500) // videos play on, and images arrive, without a scroll
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(beat)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [])
  return ref
}
