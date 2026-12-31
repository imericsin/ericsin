import { useEffect, useRef } from 'react'

/** The labels over Work, Archives and projects have no background, so each one goes
    black or white to suit the image passing behind it (`data-on`, styled in v8.css). */
const N = 40
const DARK = 0.24 // luminance; at 0.18 black and white read equally well, and white looks better just above it
const seen = new WeakMap<Element, { grid: Float32Array; at: number }>()
let ctx: CanvasRenderingContext2D | null = null
const linear = (v: number) => (v / 255) ** 2.2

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
  const grid = Float32Array.from({ length: N * N }, (_, i) => 0.2126 * linear(data[i * 4]) + 0.7152 * linear(data[i * 4 + 1]) + 0.0722 * linear(data[i * 4 + 2]))
  seen.set(el, { grid, at: now })
  return grid
}

function behind(label: Element) {
  const box = label.getBoundingClientRect()
  const under = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    .find(e => e instanceof HTMLImageElement || e instanceof HTMLVideoElement) as HTMLImageElement | HTMLVideoElement | undefined
  const fog = under?.closest<HTMLElement>('[data-fog]')
  if (fog && fog.dataset.fog !== 'done') return '' // still clearing: mostly white
  const grid = under && !label.contains(under) && gridOf(under)
  if (!grid) return ''
  // Pictures fill their box, cropped evenly where the shape differs.
  const pic = under.getBoundingClientRect()
  const [w, h] = under instanceof HTMLVideoElement ? [under.videoWidth, under.videoHeight] : [under.naturalWidth, under.naturalHeight]
  const scale = Math.max(pic.width / w, pic.height / h)
  const cell = (v: number, start: number, size: number, full: number) =>
    Math.min(N - 1, Math.max(0, Math.floor((v - start + (full - size) / 2) / full * N)))
  const [x0, x1] = [box.left, box.right].map(x => cell(x, pic.left, pic.width, w * scale))
  const [y0, y1] = [box.top, box.bottom].map(y => cell(y, pic.top, pic.height, h * scale))
  let sum = 0, n = 0
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { sum += grid[y * N + x]; n++ }
  return sum / n < DARK ? 'dark' : 'light'
}

export function useInk() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const wide = matchMedia('(min-width: 1024px)')
    let frame = 0
    const read = () => {
      frame = 0
      if (!ref.current || !wide.matches) return
      const labels = [...ref.current.children] as HTMLElement[]
      const on = labels.map(behind)
      labels.forEach((l, i) => { if (l.dataset.on !== on[i]) l.dataset.on = on[i] })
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
