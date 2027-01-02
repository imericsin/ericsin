import { parseLayout, resolveAssets } from '../lib/parseLayout'
import type { LayoutBlock, WorkMeta } from '../types/work'

export interface Study { meta: WorkMeta; blocks: LayoutBlock[] }
export interface ArchiveItem {
  filename: string
  date: string // DD.MM.YYYY
  size: number
  thumb?: string // a small copy, for the grid
  width?: number
  height?: number
}

/** Fetches a thing once, and can hand it over without waiting after that. */
function once<T>(fetcher: (key: string) => Promise<T>) {
  const ready = new Map<string, T>()
  const going = new Map<string, Promise<T>>()
  return {
    peek: (key = '') => ready.get(key),
    load(key = '') {
      let p = going.get(key)
      if (!p) {
        p = fetcher(key).then(v => { ready.set(key, v); return v })
        going.set(key, p)
        p.catch(() => going.delete(key)) // so it can be tried again
      }
      return p
    },
  }
}

/** Resolves to null when there is no such case study. */
export const studies = once<Study | null>(async slug => {
  const base = `/work/${encodeURIComponent(slug)}`
  const [layout, assets] = await Promise.all([fetch(`${base}/layout.md`), fetch(`${base}/assets.json`)])
  const raw = layout.ok ? await layout.text() : ''
  // The SPA fallback answers unknown paths with index.html and a 200.
  if (!raw.startsWith('---')) return null
  const files: string[] = assets.ok ? await assets.json() : []
  const { meta, blocks } = parseLayout(raw, slug)
  return { meta, blocks: resolveAssets(files, slug, blocks) }
})

export const archives = once<ArchiveItem[]>(() => fetch('/archives/manifest.json').then(r => r.json()))

/** Small still of a case study's hero; see scripts/media-info.mjs. */
export const heroStill = (slug: string) => `/ui/posters/${encodeURIComponent(slug)}-hero.webp`

/** The image itself is kept, so that the browser has it at hand for the page that shows it. */
const stills = once<HTMLImageElement>(async src => {
  const img = new Image()
  img.src = src
  await img.decode().catch(() => {}) // some have none
  return img
})
export const hasStill = (slug: string) => !!stills.peek(heroStill(slug))?.naturalWidth

/** Everything a page needs in order to appear whole. */
export async function prepare(path: string) {
  try {
    if (path === '/archives') await archives.load()
    else if (path.startsWith('/work/')) {
      const slug = decodeURIComponent(path.slice(6))
      await Promise.all([studies.load(slug), stills.load(heroStill(slug))])
    }
  } catch { /* the page shows its own error */ }
}

/** Gets every case study on Work ready while nobody is waiting, one at a time, so a card pressed
    without a pause opens onto its picture. About 30 KB each. Returns a way to stop. */
export function prepareAll(slugs: string[]) {
  let on = !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  const start = async () => { for (const s of slugs) if (on) await prepare(`/work/${s}`) }
  const timer = setTimeout(() => { void start() }, 400) // after the thumbnails have been asked for
  return () => { on = false; clearTimeout(timer) }
}
