import { useEffect, useSyncExternalStore } from 'react'
import { Link, useLocation, useNavigate, type LinkProps } from 'react-router-dom'
import { prepare } from './content'
import { leave, unleave } from './motion'

const PATIENCE = 300 // ms; past this the page opens and finishes loading in view

let latest = 0

/** Where a pressed link is taking us, until that page is there, so navigation can answer the press at once. */
let heading: string | null = null
const watchers = new Set<() => void>()
const setHeading = (to: string | null) => { heading = to; watchers.forEach(w => w()) }
export function useHeading() {
  const { pathname } = useLocation()
  useEffect(() => setHeading(null), [pathname])
  return useSyncExternalStore(w => { watchers.add(w); return () => { watchers.delete(w) } }, () => heading) ?? pathname
}

/** Another way for pages to change, instead of dissolving. It calls `commit` when it is ready for the next
    page (false if that is no longer wanted), and returns false to leave the change to the dissolve. */
type Turn = (from: string, to: string, commit: () => boolean) => boolean
let turn: Turn | null = null
export const setTurn = (t: Turn) => { turn = t }

/** Drops a navigation that is still waiting for its page. */
export const stay = () => { latest++; setHeading(null); unleave() }
// Back can cancel a page before it has ever appeared, so no render would do this.
window.addEventListener('popstate', stay)

interface Props extends Omit<LinkProps, 'to'> {
  to: string
}

/** Goes to a page the way a pressed link does. The last one asked for wins. */
export function useGo() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return async (to: string, state?: unknown) => {
    const mine = ++latest
    const slow = setTimeout(() => setHeading(to), 40) // if the page is not ready, at least say we are going
    await Promise.race([prepare(to), new Promise(r => setTimeout(r, PATIENCE))])
    clearTimeout(slow)
    if (mine !== latest) return
    const same = to === pathname
    const commit = () => {
      if (mine === latest) navigate(to, { replace: same, state })
      return mine === latest
    }
    if (!same) {
      if (turn?.(pathname, to, commit)) return
      setHeading(to)
      await leave()
    }
    commit()
  }
}

/**
 * A link that gets its page ready first: on hover, focus or press, and for a
 * moment on click if need be. What is on screen stays until the next page can
 * replace it whole, then dissolves. The last link pressed wins.
 */
export default function Go({ to, state, onClick, ...rest }: Props) {
  const go = useGo()
  const warm = () => { void prepare(to) }
  return (
    <Link
      to={to}
      state={state}
      onPointerEnter={warm}
      onPointerDown={warm}
      onFocus={warm}
      onClick={e => {
        onClick?.(e)
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        void go(to, state)
      }}
      {...rest}
    />
  )
}
