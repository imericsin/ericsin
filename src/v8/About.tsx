import { useState } from 'react'
import { companies, logoRows } from '../lib/aboutData'
import Go from '../v7/Go'
import { fog, useEntrance } from '../v7/motion'
import { SKILLS } from '../v7/pages/About'
import { dates, EMAIL, Reveal } from '../v7/shared'

/** The projects on this site that came out of each job, by the job's years. */
const WORK: Record<string, [slug: string, name: string][]> = {
  '2025—2026': [['VICTORY-PLUS', 'VICTORY+'], ['APMC', 'APMC']],
  '2024—2025': [['You', 'You.com']],
  '2023—2024': [['Mosaic Finance', 'Mosaic Finance']],
  '2020—2023': [['Auditboard', 'AuditBoard']],
  '2017—2018': [['OMOMO', 'OMOMO Tea Shoppe']],
}

/** One line of the résumé, on the page's four columns. Opens to what Eric did
    there and the work it led to. */
function Job({ job }: { job: (typeof companies)[number] }) {
  const [open, setOpen] = useState(false)
  const line = <><span>{dates(job.status)}</span><span>{job.name.replace(/( Inc\.|, LLC)$/, '')}</span><span>{job.role}</span></>
  if (!job.paras.length) return <li className="role"><div className="role__line">{line}</div></li>
  const work = WORK[job.status]
  return (
    <li className="role" data-open={open}>
      <button type="button" className="role__line" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        {line}
        <img src="/v7/plus.svg" width={8} height={8} alt="" />
      </button>
      <div className="role__more" inert={!open}>
        <div><div className="role__text prose">
          {job.paras.map(p => <p key={p}>{p}</p>)}
          {work && <p className="quiet">See {work.map(([slug, name], i) => <span key={slug}>{i > 0 && ', '}<Go to={`/work/${slug}`} className="link">{name}</Go></span>)}</p>}
        </div></div>
      </div>
    </li>
  )
}

/** The rest in short lines, at the foot of the words. */
const FACTS = [
  ['Worked with', logoRows.flat().map(l => l.alt).join(', ')],
  ['Skills', SKILLS.join(', ')],
  ['Education', 'Bachelor of Fine Arts, Graphic Design'],
  ['Contact', <a href={`mailto:${EMAIL}`} className="link">{EMAIL}</a>],
] as const

export default function About() {
  return (
    <main className="study about" data-enter={useEntrance()}>
      <h1 className="sr-only">About Eric Sin</h1>

      <section className="me">
        <div className="me__photo" ref={fog} data-fog=""><img src="/v7/portrait-full.webp" width={1500} height={1661} alt="Eric Sin in profile" /></div>
        <div className="me__side">
          <div className="prose">
            <Reveal as="p">I’m a multidisciplinary designer that’s been working to help businesses scale and build brand and product systems since 2006.</Reveal>
            <Reveal as="p" delay={100}>I’ve been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</Reveal>
            <Reveal as="p" delay={200}>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft. This is the way I’ve been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I’ve gone.</Reveal>
          </div>
          <dl className="facts">{FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </section>

      <section className="roles" aria-label="Experience">
        <ul>{companies.map(c => <Job key={c.name + c.status} job={c} />)}</ul>
      </section>
    </main>
  )
}
