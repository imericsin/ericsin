import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { companies, logoRows } from '../lib/aboutData'
import Go from '../v7/Go'
import { fog, useEntrance } from '../v7/motion'
import { dates } from '../v7/shared'
import { Close } from './Index'

type Company = (typeof companies)[number]

/** What each job left behind, by the job's years: projects on this site, and one picture.
    `focus` is the part to keep when the picture is cropped tall. The pictures in
    `public/v7/about` are smaller copies from the archives. */
const WORK: Record<string, { projects?: [slug: string, name: string][]; image: string; focus?: string }> = {
  '2025—2026': { projects: [['VICTORY-PLUS', 'VICTORY+'], ['APMC', 'APMC']], image: '/v7/posters/VICTORY-PLUS-cover.webp', focus: '72%' },
  '2024—2025': { projects: [['You', 'You.com']], image: '/v7/posters/You-cover.webp', focus: '84%' },
  '2023—2024': { projects: [['Mosaic Finance', 'Mosaic Finance']], image: '/v7/posters/Mosaic Finance-cover.webp', focus: '18%' },
  '2020—2023': { projects: [['Auditboard', 'AuditBoard']], image: '/v7/about/auditboard.webp', focus: '96%' },
  '2018—2020': { image: '/v7/about/kidoodle-2018.webp' },
  '2017—2018': { projects: [['OMOMO', 'OMOMO Tea Shoppe']], image: '/v7/posters/OMOMO-cover.webp' },
  '2012—2018': { image: '/v7/about/kidoodle-2012.webp' },
}
const name = (c: Company) => c.name.replace(/,? (Co\. Inc\.|LLC)$/, m => m.includes('Co') ? ' Co.' : '')

const Words = () => (
  <div className="prose about__text">
    <p>I’m a multidisciplinary designer that’s been working to help businesses scale and build brand and product systems since 2006.</p>
    <p>I’ve been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</p>
    <p>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft. This is the way I’ve been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I’ve gone.</p>
  </div>
)

const Told = ({ job }: { job: Company }) => {
  const projects = WORK[job.status]?.projects
  return <>
    {job.paras.map(p => <p key={p}>{p}</p>)}
    {projects && <p>See {projects.map(([slug, label], i) => <span key={slug}>{i > 0 && ', '}<Go to={`/work/${slug}`} className="link">{label}</Go></span>)}</p>}
  </>
}

/** The résumé, a line a job. A line opens to what Eric did there. */
function Roles({ onPoint }: { onPoint?: (status: string) => void }) {
  const [open, setOpen] = useState('')
  return (
    <ul className="roles" onPointerLeave={e => { if (e.pointerType === 'mouse') onPoint?.(open) }}>
      {companies.map(job => {
        const line = <><span>{name(job)}</span><span>{job.role}</span><span>{dates(job.status)}</span></>
        const point = (e: React.PointerEvent) => { if (e.pointerType === 'mouse') onPoint?.(job.status) }
        if (!job.paras.length) return <li className="role" key={job.status} onPointerEnter={point}><div className="role__line">{line}</div></li>
        const shown = open === job.status
        return (
          <li className="role" key={job.status} data-open={shown} onPointerEnter={point}>
            <button type="button" className="role__line" aria-expanded={shown} onFocus={() => onPoint?.(job.status)}
              onClick={() => { setOpen(shown ? '' : job.status); onPoint?.(job.status) }}>{line}</button>
            <div className="role__more" inert={!shown}><div><div className="role__text prose">
              {onPoint && <img className="role__pic" src={WORK[job.status].image} alt="" loading="lazy" />}
              <Told job={job} />
            </div></div></div>
          </li>
        )
      })}
    </ul>
  )
}

const Head = () => (
  <header className="head">
    <p>2006—26</p>
    <div><h1 className="label">Eric Sin</h1><p className="quiet">Designer &amp; creator</p></div>
    <div className="head__role"><p>Staff Product Designer</p><p className="quiet">Netflix</p></div>
    <Close className="head__year" />
  </header>
)
const Portrait = () => <div className="portrait" ref={fog} data-fog=""><img src="/v7/portrait-full.webp" width={1500} height={1661} alt="Eric Sin in profile" /></div>
const clients = logoRows.flat().map(l => l.alt)

/** A: opens like a project does. */
const Opened = () => <>
  <Head /><Portrait />
  <section className="about__row"><h2 className="label">Approach</h2><Words /></section>
  <section className="about__row"><h2 className="label">Experience</h2><Roles /></section>
  <section className="about__row"><h2 className="label">Worked with</h2><p>{clients.join(', ')}</p></section>
</>

/** B: scrolls like Home does, a job at a time. */
const Career = () => <>
  <Head /><Portrait />
  <section className="about__row"><h2 className="label">Approach</h2><Words /></section>
  {companies.filter(c => c.paras.length).map(job => (
    <article className="stint" key={job.status}>
      <header className="head"><p>{dates(job.status)}</p><div><h2 className="label">{name(job)}</h2><p className="quiet">{job.role}</p></div></header>
      <div className="cover" style={{ aspectRatio: '16 / 9' }} ref={fog} data-fog=""><img src={WORK[job.status].image} alt="" loading="lazy" /></div>
      <div className="stint__words"><div className="prose"><Told job={job} /></div></div>
    </article>
  ))}
</>

/** C: one screen. The picture is Eric until a job is pointed at, then its work. */
function Duo() {
  const [at, setAt] = useState('')
  const image = WORK[at]?.image
  return (
    <>
    <header className="head duo__head"><p>About</p><Close className="head__year" /></header>
    <div className="duo">
      <h1 className="sr-only">About Eric Sin</h1>
      <div className="duo__pic" ref={fog} data-fog="">
        <img src="/v7/portrait-full.webp" alt="Eric Sin in profile" data-on={!image || undefined} />
        {Object.values(WORK).map(w => <img key={w.image} src={w.image} alt="" style={{ objectPosition: w.focus }} data-on={w.image === image || undefined} />)}
      </div>
      <div className="duo__side"><Words /><Roles onPoint={setAt} /></div>
    </div>
    </>
  )
}

export default function About() {
  const entrance = useEntrance()
  const v = new URLSearchParams(useLocation().search).get('v')
  return <main className="study about" data-enter={entrance}>{v === 'a' ? <Opened /> : v === 'b' ? <Career /> : <Duo />}</main>
}
