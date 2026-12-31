import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'
import type { WorkCard } from '../hooks/useWorkIndex'
import Go, { stay } from './Go'
import Gradient from './Gradient'
import { closeNow, ms, reducedMotion, stage } from './motion'
import { dates, EMAIL, Socials } from './shared'

export const PAGES = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
  { label: 'Archives', to: '/archives' },
  { label: 'About', to: '/about' },
]

interface Props {
  cards: WorkCard[]
  onChat?: () => void
  pages?: typeof PAGES
  glow?: boolean
}

/** When line i of n starts to rise. The list's length never makes it slower. */
const at = (from: number, i = 0, n = 1) => ({ '--at': `${Math.round(from + (60 * i) / Math.max(1, n - 1))}ms` }) as CSSProperties

const Logo = () => <img src="/ui/logo.svg" width={68} height={16} alt="" />

/*
 * Opening is keyframes in the stylesheet: a wipe down, then masked text.
 * Closing is transitions (blur and fade) that run after the dialog has really
 * closed, so the page underneath works at once and pressing Directory again
 * picks the menu up from wherever it had faded to. Closed before the wipe is
 * done, it goes back the way it came instead.
 */
export default function Directory({ cards, onChat, pages = PAGES, glow = true }: Props) {
  const { pathname, key } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const wipe = useRef<Animation[]>([]) // the entrance, while it is being undone

  function open() {
    const el = dialog.current!
    if (el.open) return
    el.removeAttribute('data-instant')
    if (el.hasAttribute('data-retract')) {
      el.removeAttribute('data-retract')
      wipe.current.forEach(a => { a.playbackRate = 1; a.play() })
    }
    el.showModal()
  }

  function close() {
    const el = dialog.current!
    if (!el.open) return
    stage.covered = false
    const wiping = sheet.current!.getAnimations().find(a => (a as CSSAnimation).animationName === 'wipe')
    if (wiping && !reducedMotion()) {
      // Back up at least as fast as it came, and always within the exit time.
      const rate = -Math.max(1, Number(wiping.currentTime) / (ms('exit') - 20))
      wipe.current = el.getAnimations({ subtree: true }).filter(a => ['wipe', 'mask'].includes((a as CSSAnimation).animationName))
      wipe.current.forEach(a => { a.playbackRate = rate })
      el.setAttribute('data-retract', '')
    }
    el.close()
  }

  // The page behind has just changed: only now does the menu let go of it.
  // Covers links, and browser back/forward while the menu is open.
  useLayoutEffect(close, [key])

  const current = (to: string) => ({
    to,
    'aria-current': pathname === to ? ('page' as const) : undefined,
  })

  return (
    <>
      <header className="bar">
        <button type="button" className="directory" aria-haspopup="dialog" onClick={open}>
          Directory <img src="/ui/plus.svg" width={12} height={12} alt="" />
        </button>
        <Go to="/" className="logo" aria-label="Eric Sin, home"><Logo /></Go>
      </header>

      <dialog
        ref={dialog}
        className="menu"
        aria-label="Directory"
        onCancel={e => { e.preventDefault(); stay(); close() }}
        onTransitionEnd={e => { if (e.target === dialog.current && !dialog.current.open) dialog.current.removeAttribute('data-retract') }}
        onClick={e => {
          // A press on something the wipe has not uncovered yet still counts.
          if (e.target !== dialog.current) return
          const hit = [...dialog.current.querySelectorAll<HTMLElement>('a, button')].find(n => {
            const b = n.getBoundingClientRect()
            return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom
          })
          hit?.click()
        }}
      >
        <div ref={sheet} className="menu__sheet" onAnimationEnd={e => { if (e.target === sheet.current) stage.covered = dialog.current!.open }}>
          {glow && <div className="menu__glow" aria-hidden><Gradient /></div>}
          <div className="grid menu__inner">
            <button type="button" className="directory directory--close" onClick={() => { stay(); close() }}>
              Directory <img src="/ui/plus.svg" width={12} height={12} alt="" />
              <span className="sr-only">, close</span>
            </button>
            <nav className="menu__pages display" aria-label="Pages">
              {pages.map((p, i) => (
                <Go key={p.to} {...current(p.to)}>
                  <span className="menu__line" style={at(40, i, pages.length)}>{p.label}</span>
                </Go>
              ))}
            </nav>
            <nav className="menu__work" aria-label="Projects">
              {cards.map((c, i) => (
                <Go key={c.slug} {...current(`/work/${c.slug}`)}>
                  <span className="menu__line" style={at(60, i, cards.length)}>
                    <span>{c.name}</span>
                    <span className="muted">{dates(c.dateRange)}</span>
                  </span>
                </Go>
              ))}
            </nav>
            <div className="menu__contact">
              {onChat && <button type="button" onClick={() => { closeNow(); onChat() }}><span className="menu__line">Ask Eric</span></button>}
              <a href={`mailto:${EMAIL}`}><span className="menu__line">{EMAIL}</span></a>
            </div>
            <div className="menu__socials"><div className="menu__line"><Socials /></div></div>
          </div>
          <Go to="/" className="logo" aria-label="Eric Sin, home"><Logo /></Go>
        </div>
      </dialog>
    </>
  )
}
