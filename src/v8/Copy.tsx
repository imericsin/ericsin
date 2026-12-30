import type { Study } from '../v7/content'
import { Fragment } from 'react'
import { SOCIALS } from '../v7/shared'
import { Prose } from '../v7/pages/CaseStudy'

const SHORT: Record<string, string> = { YouTube: 'YT', LinkedIn: 'LI', Threads: 'TH', Instagram: 'IG' }

/** YT / LI / TH / IG, on the logo's line at the bottom of the left side. The email
    is on About. */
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

/** On the left of every page but a project's, where that project's overview goes. */
export const Bio = () => (
  <p className="bio">Eric Sin is a designer &amp; creator, with 20 years across streaming, finance, AI and GRC. Currently serving as&nbsp;Staff Product Designer, NCXD at Netflix,&nbsp;Inc.</p>
)

/** A project's overview, on the left of its page. */
export function Overview({ study }: { study: Study }) {
  const raw = study.blocks.find(b => b.type === 'OVERVIEW')?.text ?? ''
  return <Prose>{raw.split(/(?:^|\n)---\n/).slice(1).join('\n').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*##.*\n/, '').trim()}</Prose>
}
