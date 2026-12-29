import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import type { WorkCard } from '../hooks/useWorkIndex'
import Gradient from './Gradient'
import { reach, RippleLink, wave, type Point, type Wave } from './ripple'
import { dates, EMAIL, reducedMotion, Socials } from './shared'

const PAGES = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
  { label: 'Archives', to: '/archives' },
  { label: 'About', to: '/about' },
]

interface Props {
  cards: WorkCard[]
  onChat: () => void
}

const Logo = () => <img src="/v7/logo.svg" width={68} height={16} alt="" />

export default function Directory({ cards, onChat }: Props) {
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const current = useRef<{ wave: Wave; closing: boolean } | null>(null)

  /** Black spreads out from the button, or drains back into it. */
  function run(closing: boolean) {
    const el = dialog.current!
    if (reducedMotion()) return closing ? el.close() : el.showModal()
    const b = button.current!.getBoundingClientRect()
    const at: Point = { x: b.right - 6, y: b.top + b.height / 2 } // the plus
    // Pressed again mid-way, it turns around from where it is.
    const from = current.current ? current.current.wave.radius() : closing ? reach(at) : 0
    current.current?.wave.animation.cancel()
    if (!el.open) el.showModal()
    el.toggleAttribute('data-closing', closing)
    const w = wave({ el: sheet.current!, host: el }, at, from, closing ? 0 : reach(at), closing ? 650 : 900)
    current.current = { wave: w, closing }
    w.animation.onfinish = () => {
      if (closing) return el.close()
      w.animation.cancel() // fully open: drop the clip so resizing is safe
      current.current = null
    }
  }
  const toggle = () => run(!!dialog.current?.open && !current.current?.closing)
  const close = () => run(true)
  const closeNow = () => dialog.current?.close()

  /** However it closed (⌘K, a page change, the end of the wave), start clean. */
  function onClosed() {
    current.current?.wave.animation.cancel()
    current.current = null
    dialog.current?.removeAttribute('data-closing')
  }

  // Covers browser back/forward while the menu is open.
  useEffect(closeNow, [pathname])

  return (
    <>
      <header className="bar">
        <button ref={button} type="button" className="directory" aria-haspopup="dialog" onClick={toggle}>
          Directory <img src="/v7/plus.svg" width={12} height={12} alt="" />
        </button>
        <RippleLink to="/" className="logo" aria-label="Eric Sin, home"><Logo /></RippleLink>
      </header>

      <dialog
        ref={dialog}
        className="menu"
        aria-label="Directory"
        onClose={onClosed}
        onCancel={e => { e.preventDefault(); close() }}
      >
        <div className="menu__sheet" ref={sheet}>
          <div className="menu__glow" aria-hidden><Gradient /></div>
          <div className="grid menu__inner">
            <button type="button" className="directory directory--close" onClick={toggle}>
              Directory <img src="/v7/plus.svg" width={12} height={12} alt="" />
              <span className="sr-only">, close</span>
            </button>
            <nav className="menu__pages display" aria-label="Pages">
              {PAGES.map(p => (
                <RippleLink key={p.to} to={p.to} onSamePage={close} aria-current={pathname === p.to ? 'page' : undefined}>
                  {p.label}
                </RippleLink>
              ))}
            </nav>
            <nav className="menu__work" aria-label="Projects">
              {cards.map(c => (
                <RippleLink key={c.slug} to={`/work/${c.slug}`} onSamePage={close}>
                  <span>{c.name}</span>
                  <span className="muted">{dates(c.dateRange)}</span>
                </RippleLink>
              ))}
            </nav>
            <div className="menu__contact">
              <button type="button" onClick={() => { closeNow(); onChat() }}>Ask Eric</button>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
            <div className="menu__socials"><Socials /></div>
          </div>
          <RippleLink to="/" className="logo" aria-label="Eric Sin, home" onSamePage={close}><Logo /></RippleLink>
        </div>
      </dialog>
    </>
  )
}
