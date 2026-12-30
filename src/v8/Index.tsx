import { companies } from '../lib/aboutData'
import { fog, useEntrance } from '../v7/motion'
import { SKILLS } from '../v7/pages/About'
import { dates, Reveal } from '../v7/shared'
import { BIO, Links } from './Copy'

const FACTS: [string, string[]][] = [
  ['Education', ['Bachelor of Fine Arts, Graphic Design']],
  ['Years Active', ['2006—2026']],
  ['Skills & Specializations', SKILLS],
]

/** Who Eric is, on one screen: the large logo, the portrait and the words, then
    the facts under the portrait and the jobs under the words (Eric's mockup). */
export default function Index() {
  return (
    <main className="index" data-enter={useEntrance()}>
      <h1 className="mark"><img src="/v7/logo.svg" width={68} height={16} alt="Eric Sin" /></h1>
      <div className="index__photo" ref={fog} data-fog=""><img src="/v7/portrait-full.webp" width={1500} height={1661} alt="Eric Sin in profile" /></div>
      <div className="index__words">
        <Reveal as="p" className="bio">{BIO}</Reveal>
        <Reveal as="p" delay={100}>I’ve been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</Reveal>
        <Reveal as="p" delay={200}>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft. This is the way I’ve been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I’ve gone.</Reveal>
      </div>
      <ul className="index__jobs" aria-label="Experience">
        {companies.map(c => <li key={c.name + c.status}><span className="quiet">{dates(c.status)}</span><span>{c.name.replace(/( Inc\.|, LLC)$/, '')}</span></li>)}
      </ul>
      <dl className="index__facts">
        {FACTS.map(([k, v]) => <div key={k}><dt className="quiet">{k}</dt>{v.map(x => <dd key={x}>{x}</dd>)}</div>)}
      </dl>
      <Links />
    </main>
  )
}
