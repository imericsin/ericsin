import type { WorkCard } from '../hooks/useWorkIndex'

/** The small square beside the project in view, and the two images under its
    hero on Home. `npm run media` makes the pair's stills from these names, so
    run it after changing them. */
import details from './projects.json'

const all = details as Record<string, { accent: string; pair: string[] }>
export const accent = (slug?: string) => (slug && all[slug]?.accent) || 'var(--ink)'
export const pair = (slug: string) => (all[slug]?.pair ?? []).map((_, i) => `/v7/posters/${encodeURIComponent(slug)}-pair-${i + 1}.webp`)

export const number = (i: number) => String(i + 1).padStart(3, '0')
/** "APMC (A Parent Media Co. Inc.)" is just "APMC" in the list. */
export const short = (name: string) => name.replace(/ \(.*\)$/, '')
/** The last year named: 2026 for "2024-2026", 2024 for "2024—Present". */
export const year = (c: WorkCard) => c.dateRange.match(/\d{4}/g)?.pop() ?? c.date.slice(0, 4)

/** Newest first by the year shown, ongoing work ahead within a year. */
export function ordered(cards: WorkCard[]) {
  const ongoing = (c: WorkCard) => Number(/present/i.test(c.dateRange))
  return [...cards].sort((a, b) => year(b).localeCompare(year(a)) || ongoing(b) - ongoing(a) || b.date.localeCompare(a.date))
}
