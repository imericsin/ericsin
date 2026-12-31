import { useState } from 'react'
import { companies, logoRows } from '../../lib/aboutData'
import { fog, useEntrance } from '../motion'
import { dates, Footer, Reveal } from '../shared'

export const SKILLS = ['Brand Design', 'Product Design', 'Brand Strategy', 'Marketing', 'Web Design', 'Front End Development', 'Design Systems']

export function Job({ job }: { job: (typeof companies)[number] }) {
  const [open, setOpen] = useState(false)
  const summary = (
    <>
      <span className="label">{job.name}</span>
      <span className="copy">{job.role}</span>
      <span className="copy job__years">{dates(job.status)}</span>
    </>
  )
  if (!job.paras.length) return <li className="job"><div className="job__row">{summary}</div></li>
  return (
    <li className="job" data-open={open}>
      <button type="button" className="job__row" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        {summary}
        <img src="/ui/plus.svg" width={12} height={12} alt="" />
      </button>
      <div className="job__more">
        <div>
          <div className="copy prose">{job.paras.map(p => <p key={p}>{p}</p>)}</div>
        </div>
      </div>
    </li>
  )
}

export default function About() {
  return (
    <main className="page about" data-enter={useEntrance()}>
      <header className="grid">
        <Reveal as="h1" className="display at-main">
          <span>I’m a</span> multidisciplinary designer <span>that’s been working to help businesses</span> scale and build brand and product systems <span>since 2006.</span>
        </Reveal>
      </header>

      <section className="grid row">
        <h2 className="label">About</h2>
        <img className="about__photo" ref={fog} data-fog="" src="/about/photo.jpg" width={730} height={730} alt="Eric Sin" />
        <div className="at-copy copy prose">
          <Reveal as="p" delay={160}>I’ve been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</Reveal>
          <Reveal as="p" delay={240}>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft. This is the way I’ve been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I’ve gone.</Reveal>
        </div>
      </section>

      <section className="grid row">
        <h2 className="label">Experience</h2>
        <ul className="at-main jobs">{companies.map(c => <Job key={c.name + c.status} job={c} />)}</ul>
      </section>

      <section className="grid row">
        <h2 className="label">Worked with</h2>
        <div className="at-main logos">
          {logoRows.flat().map(l => <img key={l.alt} src={l.src} alt={l.alt} />)}
        </div>
      </section>

      <section className="grid row">
        <h2 className="label">Skills</h2>
        <ul className="copy about__skills">{SKILLS.map(s => <li key={s}>{s}</li>)}</ul>
        <div className="at-copy">
          <h3 className="label">Education</h3>
          <p className="copy">Bachelor of Fine Arts, Graphic Design</p>
        </div>
      </section>
      <Footer />
    </main>
  )
}
