import PageFooter from '../components/PageFooter'
import ExperienceCard from '../components/ExperienceCard'
import { delayAt } from '../lib/revealDelay'
import { companies, logoRows } from '../lib/aboutData'

const interests = [
  { label: 'Gaming',      img: '/about/interests/gaming.png' },
  { label: 'Pets',        img: '/about/interests/pets.png' },
  { label: 'Photography', img: '/about/interests/photography.png' },
  { label: 'Design',      img: '/about/interests/design.png' },
]

export default function About() {
  return (
    <>
      {/* ── Mobile-only: full-bleed hero photo — sibling of .page, no padding context ── */}
      <div className="about-hero-mobile">
        <img loading="lazy" src="/about/photo-mobile.jpg" alt="Eric Sin" className="about-hero-mobile__img" />
      </div>

    <div className="page page--about">

      {/* ── v6.5 layout: two 12-col sections (3COL / spacer / 5COL) — see
          Figma "V6.5 / About" (node 3542:41331). Rendered unconditionally
          alongside the pre-reskin markup below; v65.css hides whichever
          set doesn't match the active build via .v65-only / .v65-hide
          selectors, so main's DOM and behavior are untouched. */}
      <div className="v65-about">
        <section className="v65-about__section">
          <div className="v65-about__col-3col">
            <div className="v65-about__photo-wrap anim" style={{ animationDelay: '0.1s' }}>
              <img src="/about/photo.jpg" alt="Eric Sin" className="v65-about__photo" />
            </div>
          </div>
          <div className="v65-about__spacer" />
          <div className="v65-about__col-5col">
            <p className="v65-about__eyebrow anim" style={{ animationDelay: '0.05s' }}>About</p>
            <div className="v65-about__body">
              <p className="anim" style={{ animationDelay: '0.1s' }}>I'm a multidisciplinary designer that's been working to help businesses scale and build brand and product systems since 2006.</p>
              <p className="anim" style={{ animationDelay: '0.15s' }}>I've been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</p>
              <p className="anim" style={{ animationDelay: '0.2s' }}>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft. This is the way I've been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I've gone.</p>
            </div>
          </div>
        </section>

        <section className="v65-about__section">
          <div className="v65-about__col-3col v65-about__meta">
            <div className="v65-about__meta-row anim" style={{ animationDelay: '0.05s' }}>
              <p className="v65-about__meta-label">Education</p>
              <p className="v65-about__meta-value">Bachelor of Fine Arts, Graphic Design</p>
            </div>
            <div className="v65-about__meta-row anim" style={{ animationDelay: '0.1s' }}>
              <p className="v65-about__meta-label">Years Active</p>
              <p className="v65-about__meta-value">2006—2026</p>
            </div>
            <div className="v65-about__meta-row anim" style={{ animationDelay: '0.15s' }}>
              <p className="v65-about__meta-label">Skills &amp; Specializations</p>
              <p className="v65-about__meta-value">
                Brand Design<br />
                Product Design<br />
                Brand Strategy<br />
                Marketing<br />
                Web Design<br />
                Front End Development<br />
                Design Systems
              </p>
            </div>
          </div>
          <div className="v65-about__spacer" />
          <div className="v65-about__col-5col v65-about__timeline">
            {companies.map((co, i) => (
              <p key={i} className="v65-about__timeline-row anim" style={{ animationDelay: delayAt(i, 0) }}>
                <span className="v65-about__timeline-status">{co.status}</span>
                <br />
                <span className="v65-about__timeline-name">{co.name}</span>
                <br />
                {co.role}
              </p>
            ))}
          </div>
        </section>
      </div>

      {/* ── Mobile-only: bio text section ── */}
      <div className="about-bio-mobile">
        <h1 className="about-heading-mobile">About</h1>
        <div className="about-bio-mobile__body">
          <p>I'm a multidisciplinary designer that's been working to help businesses scale and build brand and product systems since 2006.</p>
          <p>I've been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</p>
          <p>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft.</p>
          <p>This is the way I've been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I've gone.</p>
        </div>
      </div>

      {/* ── Section 1: About — desktop only, 10-column: label / image / spacer / content ── */}
      <section className="about-cols about-bio about-bio--desktop">
        <div className="about-col-label">
          <h1 className="about-heading anim" style={{ animationDelay: '0.05s' }}>About</h1>
        </div>
        <div className="about-col-scroll">
          <div className="about-photo-wrap anim" style={{ animationDelay: '0.2s' }}>
            <img loading="lazy" src="/about/photo.jpg" alt="Eric Sin" className="about-photo" />
          </div>
        </div>
        <div aria-hidden />
        <div className="about-col-sticky">
          <div className="about-bio__body">
            <p className="about-bio__p anim" style={{ animationDelay: '0.1s' }}>I'm a multidisciplinary designer that's been working to help businesses scale and build brand and product systems since 2006.</p>
            <p className="about-bio__p anim" style={{ animationDelay: '0.15s' }}>I've been extremely lucky to be able to work across all sorts of verticals in a close manner—often working directly with founders, directors, and CEOs.</p>
            <p className="about-bio__p anim" style={{ animationDelay: '0.2s' }}>My philosophy for design has always been the same no matter the medium or discipline—problem solving at its core with uncompromising craft.</p>
            <p className="about-bio__p anim" style={{ animationDelay: '0.25s' }}>This is the way I've been able to adapt across all teams and shifts in the industry and contribute at a high level everywhere I've gone.</p>
          </div>
        </div>
      </section>

      {/* ── Section 2: Experience — 10-column: label / logos / spacer / cards ── */}
      <section className="about-cols about-exp">
        <div className="about-col-label">
          <h2 className="about-section-heading anim" style={{ animationDelay: delayAt(0, 0) }}>Experience</h2>
        </div>
        <div className="about-col-scroll">
          <div className="about-exp__left-inner">
            <h2 className="about-section-heading about-section-heading--mobile-dupe anim" style={{ animationDelay: delayAt(0, 0) }}>Experience</h2>
            <p className="about-section-sub anim" style={{ animationDelay: delayAt(1, 0) }}>I've worked as a key contributor in the roles listed, but have gotten to work with some other incredible brands as well.</p>
            <div className="about-logo-grid">
              {logoRows.map((row, i) => (
                <div key={i} className="about-logo-row">
                  {row.map(({ src, alt }, j) => (
                    <img
                      key={alt}
                      loading="lazy"
                      src={src}
                      alt={alt}
                      className="about-logo anim"
                      style={{ animationDelay: delayAt(2 + i, j) }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div aria-hidden />
        <div className="about-col-sticky about-exp__right">
          {companies.map((co, i) => (
            <div key={i} className="anim" style={{ animationDelay: delayAt(i, 1) }}>
              <ExperienceCard name={co.name} role={co.role} status={co.status} paras={co.paras} />
            </div>
          ))}
        </div>
      </section>

      {/* ── Section 3: Interests — hidden for now ── */}
      {false && <section className="about-interests">
        <div className="about-interests__copy">
          <h2 className="about-section-heading">Interests</h2>
          <p className="about-section-sub">You can connect with me on any of these topics and I'll likely be unable to stop talking for hours. But it's always nice when you find someone who shares your interests, right?</p>
        </div>
        <div className="about-interests__grid">
          {interests.map(({ label, img }) => (
            <div key={label} className="about-interest-card">
              <div className="about-interest-img-wrap">
                <img src={img} alt={label} className="about-interest-img" />
              </div>
            </div>
          ))}
        </div>
      </section>}

    </div>
    <PageFooter />
    </>
  )
}
