import type { Study } from '../v7/content'
import { Fragment } from 'react'
import { SOCIALS } from '../v7/shared'
import { Prose } from '../v7/pages/CaseStudy'

const SHORT: Record<string, string> = { YouTube: 'YT', LinkedIn: 'LI', Threads: 'TH', Instagram: 'IG' }

/** YT / LI / TH / IG, on the logo's line at the bottom of the left side. The
    open menu shows the email in the same spot, and nowhere else does. */
export const Links = () => (
  <p className="links">
    {SOCIALS.map((s, i) => (
      <Fragment key={s.label}>
        {i > 0 && <span aria-hidden> / </span>}
        <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>{SHORT[s.label]}</a>
      </Fragment>
    ))}
  </p>
)

export const Bio = () => (
  <p className="bio">Eric Sin is a designer &amp; creator, currently Staff Product Designer at Netflix. About 20 years across streaming, finance, AI and GRC.</p>
)
export const AboutCopy = () => <p className="bio">I’m a multidisciplinary designer that’s been working to help businesses scale and build brand and product systems since 2006.</p>
export const ArchivesCopy = () => <p className="bio">20 years of ideas, snippets, and small projects that left a trail of my work.</p>

/** A project's overview. The left side has room for about `ROOM` characters, so
    any paragraphs past that open the writing on the right instead. */
const ROOM = 480
export function overview(study: Study) {
  const raw = study.blocks.find(b => b.type === 'OVERVIEW')?.text ?? ''
  const copy = raw.split(/(?:^|\n)---\n/).slice(1).join('\n').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*##.*\n/, '').trim()
  const paragraphs = copy.split(/\n\s*\n/)
  let n = 1
  while (n < paragraphs.length && paragraphs.slice(0, n + 1).join('').length <= ROOM) n++
  return { lead: paragraphs.slice(0, n).join('\n\n'), rest: paragraphs.slice(n).join('\n\n') }
}
export const Overview = ({ study }: { study: Study }) => <Prose>{overview(study).lead}</Prose>
