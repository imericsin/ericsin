import type { WorkCard } from '../hooks/useWorkIndex'

/** "APMC (A Parent Media Co. Inc.)" is just "APMC" where room is short. */
export const short = (name: string) => name.replace(/ \(.*\)$/, '')
/** The last year named: 2026 for "2024-2026", 2024 for "2024—Present". */
const year = (c: WorkCard) => c.dateRange.match(/\d{4}/g)?.pop() ?? c.date.slice(0, 4)

/** Every year a project names, for the range over Work. */
export const years = (c: WorkCard) => c.dateRange.match(/\d{4}/g) ?? [c.date.slice(0, 4)]

/** Newest first by the year shown, ongoing work ahead within a year. */
export function ordered(cards: WorkCard[]) {
  const ongoing = (c: WorkCard) => Number(/present/i.test(c.dateRange))
  return [...cards].sort((a, b) => year(b).localeCompare(year(a)) || ongoing(b) - ongoing(a) || b.date.localeCompare(a.date))
}
