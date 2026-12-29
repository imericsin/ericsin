import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { WorkCard } from '../hooks/useWorkIndex'
import { dates, EMAIL, Socials } from './shared'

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

export default function Directory({ cards, onChat }: Props) {
  const { pathname } = useLocation()
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => ref.current?.close()

  // Covers browser back/forward while the menu is open.
  useEffect(close, [pathname])

  return (
    <>
      <header className="bar">
        <button type="button" className="directory" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
          Directory <img src="/v7/plus.svg" width={12} height={12} alt="" />
        </button>
        <Link to="/" className="logo" aria-label="Eric Sin, home">
          <img src="/v7/logo.svg" width={68} height={16} alt="" />
        </Link>
      </header>

      <dialog ref={ref} className="menu" aria-label="Directory">
        <div className="grid menu__inner">
          <button type="button" className="directory directory--close" onClick={close}>
            Directory <img src="/v7/plus.svg" width={12} height={12} alt="" />
            <span className="sr-only">, close</span>
          </button>
          <nav className="menu__pages display" aria-label="Pages">
            {PAGES.map(p => (
              <Link key={p.to} to={p.to} onClick={close} aria-current={pathname === p.to ? 'page' : undefined}>
                {p.label}
              </Link>
            ))}
          </nav>
          <nav className="menu__work" aria-label="Projects">
            {cards.map(c => (
              <Link key={c.slug} to={`/work/${c.slug}`} onClick={close}>
                <span>{c.name}</span>
                <span className="muted">{dates(c.dateRange)}</span>
              </Link>
            ))}
          </nav>
          <div className="menu__contact">
            <button type="button" onClick={() => { close(); onChat() }}>Ask Eric</button>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
          <div className="menu__socials"><Socials /></div>
        </div>
      </dialog>
    </>
  )
}
