import type { Study } from '../v7/content'
import { Fragment } from 'react'
import { SOCIALS } from '../v7/shared'
import { Prose } from '../v7/pages/CaseStudy'

const SHORT: Record<string, string> = { YouTube: 'YT', LinkedIn: 'LI', Threads: 'TH', Instagram: 'IG' }

/** On the bottom line of every page; at the end of Index below 1024px, with the social links. */
export const Email = () => <p className="email"><a href="mailto:hello@ericsin.com">hello@ericsin.com</a></p>

/** YT / LI / TH / IG, beside the email. */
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

/** The non-breaking spaces keep the title, and the years, on one line. */
export const BIO = 'Eric Sin is a designer & creator, with 20\u00a0YOE across streaming, finance, AI and GRC. Currently serving as Staff\u00a0Product\u00a0Designer at\u00a0Netflix.'

/** A project's overview, at the top of its page. */
export function Overview({ study }: { study: Study }) {
  const raw = study.blocks.find(b => b.type === 'OVERVIEW')?.text ?? ''
  return <Prose>{raw.split(/(?:^|\n)---\n/).slice(1).join('\n').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*##.*\n/, '').trim()}</Prose>
}
