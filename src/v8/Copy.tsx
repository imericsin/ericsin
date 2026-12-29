import type { Study } from '../v7/content'
import { EMAIL, Socials } from '../v7/shared'
import { Prose } from '../v7/pages/CaseStudy'

const Contact = () => <div className="side__contact"><a href={`mailto:${EMAIL}`}>{EMAIL}</a><Socials /></div>

export const Bio = () => (
  <>
    <p>Eric Sin is a designer &amp; creator, currently Staff Product Designer at Netflix. About 20 years across streaming, finance, AI and GRC.</p>
    <Contact />
  </>
)
export const AboutCopy = () => (
  <>
    <p>I’m a multidisciplinary designer that’s been working to help businesses scale and build brand and product systems since 2006.</p>
    <Contact />
  </>
)
export const ArchivesCopy = () => <p>20 years of ideas, snippets, and small projects that left a trail of my work.</p>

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
