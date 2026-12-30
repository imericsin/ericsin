import type { Study } from '../v7/content'
import { Fragment } from 'react'
import { SOCIALS } from '../v7/shared'
import { Prose } from '../v7/pages/CaseStudy'

const SHORT: Record<string, string> = { YouTube: 'YT', LinkedIn: 'LI', Threads: 'TH', Instagram: 'IG' }

/** YT / LI / TH / IG, beside the copyright line; at the end of Index below 1024px. */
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

/** The non-breaking spaces keep the lines as Eric drew them. */
export const BIO = 'Eric Sin is a designer & creator, with 20 years across streaming, finance, AI and GRC. Currently serving as\u00a0Staff Product Designer, NCXD at Netflix,\u00a0Inc.'

/** A project's overview, at the top of its page. */
export function Overview({ study }: { study: Study }) {
  const raw = study.blocks.find(b => b.type === 'OVERVIEW')?.text ?? ''
  return <Prose>{raw.split(/(?:^|\n)---\n/).slice(1).join('\n').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*##.*\n/, '').trim()}</Prose>
}
