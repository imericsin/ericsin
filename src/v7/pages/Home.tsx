import { fog, useEntrance } from '../motion'
import { Reveal, Socials } from '../shared'

export default function Home() {
  return (
    <main className="home" data-enter={useEntrance()}>
      <div className="grid">
        <Reveal as="h1" className="display at-main">
          Hello, I’m Eric Sin. <span>I’m a</span> designer &amp; creator <span>currently working at</span> Netflix.
        </Reveal>
      </div>
      <section className="grid home__intro">
        <h2 className="label">Intro</h2>
        <img className="home__portrait" ref={fog} data-fog="" src="/ui/portrait.webp" width={696} height={696} fetchPriority="high" alt="Eric Sin in profile" />
        <div className="at-copy home__copy">
          <Reveal as="p" className="copy" delay={160}>
            I’m currently working at Netflix as a Staff Product Designer on the NCXD during the day. I’ve been doing this design thing for about 20 years now, working on products across industries like GRC, finance, AI, and now streaming services.
          </Reveal>
          <Socials />
        </div>
      </section>
    </main>
  )
}
