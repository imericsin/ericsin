import { useEffect, useRef, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { WorkCard } from '../hooks/useWorkIndex'
import Gradient from './Gradient'
import { dates, EMAIL, holdReveals, reducedMotion, Socials } from './shared'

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

/** When a line of the menu starts to rise, ms after opening. */
const at = (ms: number) => ({ '--at': `${ms}ms` }) as CSSProperties

const Logo = () => <img src="/v7/logo.svg" width={68} height={16} alt="" />

export default function Directory({ cards, onChat }: Props) {
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const fade = useRef<{ animation: Animation; closing: boolean } | null>(null)

  // Opening is all in the stylesheet: a wipe from the top, then masked text.
  const open = () => dialog.current!.showModal()

  /** Blurs and fades away, over the new page if a link was pressed. */
  function close() {
    const el = dialog.current!
    if (!el.open || fade.current?.closing) return
    if (reducedMotion()) return el.close() // the stylesheet has a plain fade
    if (fade.current) return turn(true)
    holdReveals()
    const animation = el.animate(
      { opacity: [1, 0], filter: ['blur(0)', 'blur(12px)'] },
      { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }, // --ease-out
    )
    fade.current = { animation, closing: true }
    el.toggleAttribute('data-closing', true)
    animation.onfinish = () => (fade.current?.closing ? el.close() : reset())
  }

  /** Pressed again mid-fade, it comes back from where it is. */
  function turn(closing: boolean) {
    fade.current!.closing = closing
    fade.current!.animation.reverse()
    dialog.current!.toggleAttribute('data-closing', closing)
  }

  /** However it closed (the fade, or ⌘K, which is instant), start clean. */
  function reset() {
    fade.current?.animation.cancel()
    fade.current = null
    dialog.current?.removeAttribute('data-closing')
  }

  // Covers browser back/forward while the menu is open.
  useEffect(close, [pathname])

  return (
    <>
      <header className="bar">
        <button type="button" className="directory" aria-haspopup="dialog" onClick={open}>
          Directory <img src="/v7/plus.svg" width={12} height={12} alt="" />
        </button>
        <Link to="/" className="logo" aria-label="Eric Sin, home"><Logo /></Link>
      </header>

      <dialog
        ref={dialog}
        className="menu"
        aria-label="Directory"
        onClose={reset}
        onCancel={e => { e.preventDefault(); close() }}
      >
        <div className="menu__sheet">
          <div className="menu__glow" aria-hidden><Gradient /></div>
          <div className="grid menu__inner">
            <button type="button" className="directory directory--close" onClick={() => (fade.current?.closing ? turn(false) : close())}>
              Directory <img src="/v7/plus.svg" width={12} height={12} alt="" />
              <span className="sr-only">, close</span>
            </button>
            <nav className="menu__pages display" aria-label="Pages">
              {PAGES.map((p, i) => (
                <Link key={p.to} style={at(80 + i * 45)} to={p.to} onClick={close} aria-current={pathname === p.to ? 'page' : undefined}>
                  {p.label}
                </Link>
              ))}
            </nav>
            <nav className="menu__work" aria-label="Projects">
              {cards.map((c, i) => (
                <Link key={c.slug} style={at(120 + i * 16)} to={`/work/${c.slug}`} onClick={close}>
                  <span>{c.name}</span>
                  <span className="muted">{dates(c.dateRange)}</span>
                </Link>
              ))}
            </nav>
            <div className="menu__contact">
              <button type="button" onClick={() => { dialog.current?.close(); onChat() }}>Ask Eric</button>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
            <div className="menu__socials"><Socials /></div>
          </div>
          <Link to="/" className="logo" aria-label="Eric Sin, home" onClick={close}><Logo /></Link>
        </div>
      </dialog>
    </>
  )
}
