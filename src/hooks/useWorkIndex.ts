import { useEffect, useState } from 'react'
import { parseFrontmatter } from '../lib/parseLayout'

export interface WorkCard {
  slug: string
  name: string
  headliner: string
  type: string
  thumb: string
  thumbType: 'image' | 'video'
  date: string
  dateRange: string
  role: string
  scope: string
  featured: boolean
}

/** Case studies that ship a hand-made thumbnail.webp alongside the jpg. The
 *  webp is dramatically smaller at card size (VICTORY+ is 2063KB → 59KB) and
 *  only ever used for the card grid — case-study heroes come from FULLHERO
 *  layout blocks and are untouched by this. */
const WEBP_THUMBS = new Set([
  'LilyLink',
  'ProducerAI',
  'REVOPS',
  'Teladerma',
  'VICTORY-PLUS',
  'You',
])

function resolveThumb(
  base: string,
  thumbFile: string | undefined,
  slug: string
): { src: string; type: 'image' | 'video' } | null {
  if (!thumbFile) return null
  const isVideo = /\.(mp4|webm|mov)$/i.test(thumbFile)
  if (!isVideo && WEBP_THUMBS.has(slug)) {
    return { src: `${base}/${thumbFile.replace(/\.(jpe?g|png)$/i, '.webp')}`, type: 'image' }
  }
  return { src: `${base}/${thumbFile}`, type: isVideo ? 'video' : 'image' }
}

interface WorkIndexOptions {
  featuredOnly?: boolean
  limit?: number
}

export function useWorkIndex({ featuredOnly = true, limit }: WorkIndexOptions = {}) {
  const [cards, setCards] = useState<WorkCard[]>([])

  useEffect(() => {
    async function load() {
      const r = await fetch('/work/projects.json').catch(() => null)
      if (!r?.ok) return
      const slugs: string[] = await r.json()

      const results = await Promise.all(
        slugs.map(async (slug) => {
          const base = `/work/${slug.replaceAll(' ', '%20')}`
          // One that fails to load leaves the others alone.
          const mdRes = await fetch(`${base}/layout.md`).catch(() => null)
          if (!mdRes?.ok) return null
          const raw = await mdRes.text()
          const meta = parseFrontmatter(raw).meta

          if (featuredOnly && !meta.featured) return null
          if (!meta.date) return null

          const hero = resolveThumb(base, meta.thumb, slug)
          if (!hero) return null

          const roleLines = meta.role?.split('\n').filter(Boolean) ?? []

          return {
            slug,
            name: meta.title ?? '',
            headliner: meta.headliner ?? meta.title ?? '',
            type: meta.type ?? '',
            thumb: hero.src,
            thumbType: hero.type,
            date: meta.date!,
            dateRange: roleLines[1] ?? '',
            role: roleLines[0] ?? '',
            scope: meta.workScope ?? '',
            featured: !!meta.featured,
          } satisfies WorkCard
        })
      )

      const filtered = results
        .filter((c): c is WorkCard => c !== null)
        .sort((a, b) => b.date.localeCompare(a.date))

      setCards(limit ? filtered.slice(0, limit) : filtered)
    }

    load()
  }, [featuredOnly, limit])

  return cards
}
