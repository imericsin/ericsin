import { companies, logoRows } from '../lib/aboutData'
import { fog, useEntrance } from '../v7/motion'
import { Job, SKILLS } from '../v7/pages/About'
import { AboutCopy, Links } from './Copy'

/** The project page's frame, with Eric in it: the portrait leads, then the
    writing, then one plain list of facts. */
export default function About() {
  return (
    <main className="study about" data-enter={useEntrance()}>
      <header className="head">
        <p>About</p>
        <div><h1 className="label">Eric Sin</h1><p className="quiet">Designer &amp; creator</p></div>
        <div className="head__role"><p>{companies[0].role.split(',')[0]}</p><p className="quiet">{companies[0].name}</p></div>
      </header>
      <div className="stacked-copy"><AboutCopy /><Links /></div>
      <div className="portrait" ref={fog} data-fog=""><img src="/v7/portrait-full.webp" width={1500} height={1661} alt="Eric Sin in profile" /></div>

      <section className="study__text">
        <h2 className="label">Approach</h2>
        <div className="copy prose">
          <p>I’ve been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</p>
          <p>My philosophy for design has always the same no matter the medium or discipline—problem solving at its core with uncompromising craft. This is the way I’ve been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I’ve gone.</p>
        </div>
      </section>

      <dl className="facts">
        <dt>Experience</dt>
        <dd><ul>{companies.map(c => <Job key={c.name + c.status} job={c} />)}</ul></dd>
        <dt>Worked with</dt>
        <dd>{logoRows.flat().map(l => l.alt).join(', ')}</dd>
        <dt>Skills</dt>
        <dd>{SKILLS.join(', ')}</dd>
        <dt>Education</dt>
        <dd>Bachelor of Fine Arts, Graphic Design</dd>
      </dl>
    </main>
  )
}
